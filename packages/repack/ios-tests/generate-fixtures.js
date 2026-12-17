// Regenerates Tests/CodeSigningTests/Fixtures/cases.json:
//
//   node ios-tests/generate-fixtures.js
//
// Bundles are signed the way CodeSigningPlugin signs them (an RS256 token from
// `jsonwebtoken` in a zero-padded 1280-byte trailer). Key pairs are created on
// every run and the private keys are never written to disk.
//
// The expected error codes of the malformed-key cases were confirmed against
// the Swift implementation (JWTDecode + SwiftyRSA) that this code replaced.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const jwt = require('jsonwebtoken');

const BEGIN_MARK = '/* RCSSB */';
const TOKEN_BUFFER_SIZE = 1280;

const ERROR = {
  none: 0,
  tokenNotFound: 10,
  tokenInvalid: 11,
  tokenDecodingFailed: 12,
  tokenVerificationFailed: 13,
  publicKeyNotFound: 14,
  publicKeyInvalid: 15,
  bundleVerificationFailed: 16,
};

const content = Buffer.from('console.log("hello ünïcode");\n'.repeat(20));
const hash = crypto.createHash('sha256').update(content).digest('hex');

function createKeys(modulusLength) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength,
  });
  return {
    privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    spki: publicKey.export({ type: 'spki', format: 'pem' }),
    pkcs1: publicKey.export({ type: 'pkcs1', format: 'pem' }),
  };
}

// mirrors CodeSigningPlugin.signAsset
function sign(payload, privateKey) {
  return jwt.sign(payload, privateKey, { algorithm: 'RS256' });
}

function withTrailer(token) {
  return Buffer.concat(
    [content, Buffer.from(BEGIN_MARK), Buffer.from(token)],
    content.length + TOKEN_BUFFER_SIZE
  );
}

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function replaceAt(text, index, replacement) {
  return text.slice(0, index) + replacement + text.slice(index + 1);
}

const rsa2048 = createKeys(2048);
const rsa4096 = createKeys(4096);
const signed2048 = withTrailer(sign({ hash }, rsa2048.privateKey));
const signed4096 = withTrailer(sign({ hash }, rsa4096.privateKey));
const [header, payload, signature] = sign({ hash }, rsa2048.privateKey).split(
  '.'
);

const cases = [];

function add(name, file, publicKey, errorCode, options = {}) {
  const hasToken = options.hasToken ?? true;
  const bundle = hasToken ? content : file;
  cases.push({
    name,
    file: file ? file.toString('base64') : null,
    publicKey,
    hasToken,
    bundle: bundle ? bundle.toString('base64') : null,
    errorCode,
  });
}

// valid bundles
add('2048-bit key, SPKI PEM', signed2048, rsa2048.spki, ERROR.none);
add('2048-bit key, PKCS#1 PEM', signed2048, rsa2048.pkcs1, ERROR.none);
add('4096-bit key, SPKI PEM', signed4096, rsa4096.spki, ERROR.none);
add('4096-bit key, PKCS#1 PEM', signed4096, rsa4096.pkcs1, ERROR.none);
add(
  'key surrounded by whitespace',
  signed2048,
  `\n  ${rsa2048.spki}\n\n`,
  ERROR.none
);
add(
  'key with CRLF line endings',
  signed2048,
  rsa2048.spki.replaceAll('\n', '\r\n'),
  ERROR.none
);
add(
  'key with a corrupted footer line',
  signed4096,
  rsa4096.spki.replace('-----END', 'K----END'),
  ERROR.none
);

// tampering
const tampered = Buffer.from(signed2048);
tampered[5] ^= 1;
cases.push({
  name: 'bundle modified after signing',
  file: tampered.toString('base64'),
  publicKey: rsa2048.spki,
  hasToken: true,
  bundle: tampered.subarray(0, content.length).toString('base64'),
  errorCode: ERROR.bundleVerificationFailed,
});
add(
  'signed with another key',
  signed2048,
  rsa4096.spki,
  ERROR.tokenVerificationFailed
);
add(
  'payload replaced, signature kept',
  withTrailer(`${header}.${base64url(JSON.stringify({ hash }))}.${signature}`),
  rsa2048.spki,
  ERROR.tokenVerificationFailed
);
add(
  'signature replaced',
  withTrailer(`${header}.${payload}.${base64url(crypto.randomBytes(256))}`),
  rsa2048.spki,
  ERROR.tokenVerificationFailed
);
{
  // algorithm confusion: HS256 with the public key as the HMAC secret
  const hsHeader = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const hsSignature = crypto
    .createHmac('sha256', rsa2048.spki)
    .update(`${hsHeader}.${payload}`)
    .digest('base64url');
  add(
    'HS256 token signed with the public key',
    withTrailer(`${hsHeader}.${payload}.${hsSignature}`),
    rsa2048.spki,
    ERROR.tokenVerificationFailed
  );
}
add(
  'unsigned token (alg none)',
  withTrailer(
    `${base64url(JSON.stringify({ alg: 'none' }))}.${payload}.${base64url('x')}`
  ),
  rsa2048.spki,
  ERROR.tokenVerificationFailed
);

// malformed tokens
add(
  'token without a hash claim',
  withTrailer(sign({ foo: 1 }, rsa2048.privateKey)),
  rsa2048.spki,
  ERROR.tokenInvalid
);
add(
  'token with a non-string hash claim',
  withTrailer(sign({ hash: 42 }, rsa2048.privateKey)),
  rsa2048.spki,
  ERROR.tokenInvalid
);
add(
  'token that is not a JWT',
  withTrailer('not-a-token'),
  rsa2048.spki,
  ERROR.tokenDecodingFailed
);
add(
  'token with two segments',
  withTrailer(`${header}.${payload}`),
  rsa2048.spki,
  ERROR.tokenDecodingFailed
);
add(
  'token with a payload that is not JSON',
  withTrailer(`${header}.${base64url('nope')}.${signature}`),
  rsa2048.spki,
  ERROR.tokenDecodingFailed
);
add(
  'token with an invalid base64 signature',
  withTrailer(`${header}.${payload}.!!!!`),
  rsa2048.spki,
  ERROR.tokenInvalid
);

// unsigned content
add('unsigned bundle', content, rsa2048.spki, ERROR.tokenNotFound, {
  hasToken: false,
});
add(
  'file shorter than the trailer',
  Buffer.from('x'),
  rsa2048.spki,
  ERROR.tokenNotFound,
  { hasToken: false }
);
add('empty file', Buffer.alloc(0), rsa2048.spki, ERROR.tokenNotFound, {
  hasToken: false,
});
add('missing file', null, rsa2048.spki, ERROR.tokenNotFound, {
  hasToken: false,
});

// public keys
add('no public key', signed2048, null, ERROR.publicKeyNotFound);
add('empty public key', signed2048, '', ERROR.publicKeyInvalid);
add(
  'public key that is not PEM',
  signed2048,
  'garbage',
  ERROR.publicKeyInvalid
);
add(
  'public key without line breaks',
  signed2048,
  rsa2048.spki.replaceAll('\n', ''),
  ERROR.publicKeyInvalid
);
add(
  'public key with an empty body',
  signed2048,
  '-----BEGIN PUBLIC KEY-----\nAAAA\n-----END PUBLIC KEY-----',
  ERROR.publicKeyInvalid
);
add(
  'truncated public key',
  signed2048,
  rsa2048.spki.slice(0, 120),
  ERROR.publicKeyInvalid
);
add(
  'public key with a padding character removed',
  signed4096,
  rsa4096.spki.replace('==', '='),
  ERROR.publicKeyInvalid
);
add(
  'public key with padding in the middle',
  signed4096,
  replaceAt(rsa4096.spki, 352, '='),
  ERROR.publicKeyInvalid
);
add(
  'public key with a corrupted footer and no padding',
  signed2048,
  rsa2048.pkcs1.replace('-----END', '-----ED'),
  ERROR.publicKeyInvalid
);

fs.writeFileSync(
  path.join(__dirname, 'Tests/CodeSigningTests/Fixtures/cases.json'),
  `${JSON.stringify({ cases }, null, 2)}\n`
);
console.log(`Wrote ${cases.length} cases`);
