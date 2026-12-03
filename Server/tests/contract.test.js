const test = require("node:test");
const assert = require("node:assert/strict");

process.env.ASSEMBLY_API_KEY = "test-key";
process.env.ASSEMBLYAI_URL = "https://assembly.test/upload";
process.env.ASSEMBLYAI_TRANSCRIPT_URL = "https://assembly.test/transcript";
process.env.ASSEMBLYAI_TIMEOUT_MS = "1000";

const { checkStatus, uploadAudio } = require("../controllers/uploadAudio");
const { isSupportedAudio, hasSupportedSignature } = require("../utilities/audioValidation");

// FIX: Imported the signature helper so the spoofed-file regression test can assert the actual behavior.

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function withMockedFetch(t, handler) {
  const originalFetch = global.fetch;
  const originalConsoleError = console.error;

  global.fetch = handler;
  console.error = () => {};

  t.after(() => {
    global.fetch = originalFetch;
    console.error = originalConsoleError;
  });
}

// FIX: Added controller tests so the queued/processing/completed/error response contract is verified without calling AssemblyAI.

test("queued status includes transcriptionResult for the client", async (t) => {
  withMockedFetch(t, async () => jsonResponse({ id: "job-1", status: "queued", text: null }));

  const res = createResponse();
  await checkStatus({ params: { id: "job-1" } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, "queued");
  assert.equal(res.body.transcriptionResult.status, "queued");
});

test("completed status returns the transcript text", async (t) => {
  withMockedFetch(t, async () => jsonResponse({ id: "job-2", status: "completed", text: "hello world" }));

  const res = createResponse();
  await checkStatus({ params: { id: "job-2" } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, "completed");
  assert.equal(res.body.transcriptionResult.text, "hello world");
  assert.equal(res.body.text, "hello world");
});

test("transcription errors expose the upstream reason", async (t) => {
  withMockedFetch(t, async () => jsonResponse({ id: "job-3", status: "error", error: "bad audio" }));

  const res = createResponse();
  await checkStatus({ params: { id: "job-3" } }, res);

  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error, "bad audio");
  assert.equal(res.body.transcriptionResult.status, "error");
});

test("upstream status failures return a JSON error", async (t) => {
  withMockedFetch(t, async () => jsonResponse({ error: "rate limited" }, 429));

  const res = createResponse();
  await checkStatus({ params: { id: "job-4" } }, res);

  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error, "rate limited");
});

test("uploads return the transcription id and upstream result", async (t) => {
  let call = 0;
  withMockedFetch(t, async () => {
    call += 1;
    if (call === 1) return jsonResponse({ upload_url: "https://audio.test/file" });
    return jsonResponse({ id: "job-5", status: "queued" });
  });

  const req = {
    file: {
      mimetype: "audio/mpeg",
      originalname: "sample.mp3",
      size: 23,
      buffer: Buffer.from(`ID3${"x".repeat(20)}`),
    },
  };
  const res = createResponse();
  await uploadAudio(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.id, "job-5");
  assert.equal(res.body.status, "queued");
  assert.equal(res.body.transcriptionResult.id, "job-5");
});

test("unsupported files are rejected before any upstream request", async (t) => {
  let fetchCalled = false;
  withMockedFetch(t, async () => {
    fetchCalled = true;
    return jsonResponse({});
  });

  const req = {
    file: {
      mimetype: "text/plain",
      originalname: "notes.txt",
      size: 20,
      buffer: Buffer.from("not audio"),
    },
  };
  const res = createResponse();
  await uploadAudio(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(fetchCalled, false);
});

test("audio detection accepts broad MIME types and extension fallbacks", () => {
  assert.equal(isSupportedAudio({ mimetype: "audio/x-wav", originalname: "sound.wav" }), true);
  assert.equal(isSupportedAudio({ mimetype: "", originalname: "sample.mp3" }), true);
  assert.equal(isSupportedAudio({ mimetype: "text/plain", originalname: "notes.txt" }), false);
});

test("spoofed audio extensions are rejected by the signature check", async (t) => {
  let fetchCalled = false;
  withMockedFetch(t, async () => {
    fetchCalled = true;
    return jsonResponse({});
  });

  const req = {
    file: {
      mimetype: "audio/mpeg",
      originalname: "fake.mp3",
      size: 15,
      buffer: Buffer.from("not audio bytes"),
    },
  };
  const res = createResponse();
  await uploadAudio(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(fetchCalled, false);
  assert.equal(hasSupportedSignature(req.file), false);
});

// FIX: Added a regression test proving that a spoofed .mp3 MIME/extension is rejected before AssemblyAI is called.

test("extensionless MP3 blobs are accepted based on their content header", () => {
  const file = {
    mimetype: "audio/mpeg",
    originalname: "recording",
    buffer: Buffer.concat([Buffer.from("ID3"), Buffer.alloc(20)]),
  };

  assert.equal(isSupportedAudio(file), true);
  assert.equal(hasSupportedSignature(file), true);
});

// FIX: Added a regression test for browser recordings that have a valid MP3 header but no file extension.

test("unsupported audio MIME types are rejected before upload", () => {
  assert.equal(isSupportedAudio({ mimetype: "audio/ogg", originalname: "voice.ogg" }), false);
  assert.equal(isSupportedAudio({ mimetype: "audio/flac", originalname: "voice.flac" }), false);
});

// FIX: Locked the server allowlist to the formats the UI advertises instead of accepting every audio/* type.

// FIX: These tests lock in the API contract and the client/server audio-type agreement so the original mismatch cannot regress.
