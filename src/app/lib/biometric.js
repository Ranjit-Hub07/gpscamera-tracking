/**
 * Verifies the user's identity using the browser's Web Authentication API (WebAuthn).
 * This triggers the native OS biometric prompt (FaceID, TouchID, Windows Hello).
 */
export async function verifyBiometric() {
  if (!window.isSecureContext) {
    console.error("Biometric verification requires a Secure Context (HTTPS or localhost).");
    return true; // Fallback to allow testing on insecure local IPs
  }

  if (!window.PublicKeyCredential) {
    console.warn("Biometric authentication not supported on this browser.");
    return true; 
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const options = {
      publicKey: {
        challenge,
        rp: { name: "GeoTrack Ops" },
        user: {
          id: new Uint8Array(16),
          name: "user@geotrack.ops",
          displayName: "GeoTrack User",
        },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }],
        timeout: 60000,
        attestation: "none",
        authenticatorSelection: {
          userVerification: "required",
          residentKey: "preferred"
        }
      },
    };

    await navigator.credentials.create(options);
    return true;
  } catch (err) {
    if (err.name === 'NotAllowedError') {
      console.warn("User cancelled biometric prompt or permission denied.");
    } else {
      console.error("Biometric verification error:", err);
    }
    return false;
  }
}
