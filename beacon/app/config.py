"""
C2 Phantom | 2026
config.py

Configuration setup and AES cryptography handling.
"""

import base64
import os
import uuid
from dataclasses import dataclass, field

from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding as crypto_padding


@dataclass
class BeaconConfig:
    """Runtime configuration for the phantom beacon"""
    server_url: str = os.environ.get("C2_SERVER_URL", "ws://localhost:8000/ws/beacon")
    aes_key: str = os.environ.get("C2_AES_KEY", "phantom-c2-32byte-key-change-me!")
    auth_token: str = os.environ.get("C2_AUTH_TOKEN", "phantom-beacon-auth-token-change-me")
    sleep_interval: float = float(os.environ.get("C2_SLEEP", "3.0"))
    jitter_percent: float = float(os.environ.get("C2_JITTER", "0.3"))
    reconnect_base: float = 2.0
    reconnect_max: float = 300.0
    beacon_id: str = field(default_factory=lambda: str(uuid.uuid4()))


config = BeaconConfig()


def aes_encrypt(plaintext: str, key: str) -> str:
    """Encrypt with AES-256-CBC. Returns: 'AES:' + Base64(IV || ciphertext)"""
    key_bytes = key.encode("utf-8")[:32].ljust(32, b"\x00")
    iv = os.urandom(16)
    padder = crypto_padding.PKCS7(128).padder()
    padded = padder.update(plaintext.encode("utf-8")) + padder.finalize()
    cipher = Cipher(algorithms.AES(key_bytes), modes.CBC(iv))
    encryptor = cipher.encryptor()
    ciphertext = encryptor.update(padded) + encryptor.finalize()
    return "AES:" + base64.b64encode(iv + ciphertext).decode("ascii")


def aes_decrypt(encoded: str, key: str) -> str:
    """Decrypt AES-256-CBC. Expects 'AES:' prefix."""
    if encoded.startswith("AES:"):
        encoded = encoded[4:]
    key_bytes = key.encode("utf-8")[:32].ljust(32, b"\x00")
    raw = base64.b64decode(encoded)
    iv = raw[:16]
    ciphertext = raw[16:]
    cipher = Cipher(algorithms.AES(key_bytes), modes.CBC(iv))
    decryptor = cipher.decryptor()
    padded = decryptor.update(ciphertext) + decryptor.finalize()
    unpadder = crypto_padding.PKCS7(128).unpadder()
    plaintext = unpadder.update(padded) + unpadder.finalize()
    return plaintext.decode("utf-8")
