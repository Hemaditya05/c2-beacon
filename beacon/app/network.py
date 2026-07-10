"""
C2 Phantom | 2026
network.py

Network related utilities for the beacon.
"""

import json
import socket
import asyncio
from typing import Any
from app.config import config, aes_encrypt, aes_decrypt

def _get_internal_ip() -> str:
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(("10.255.255.255", 1))
        ip = sock.getsockname()[0]
        sock.close()
        return ip
    except OSError:
        return "127.0.0.1"


def encode(payload: str) -> str:
    return aes_encrypt(payload, config.aes_key)

def decode(encoded: str) -> str:
    return aes_decrypt(encoded, config.aes_key)

def pack(msg_type: str, payload: dict[str, Any]) -> str:
    raw = json.dumps({"type": msg_type, "payload": payload})
    return encode(raw)

def unpack(raw: str) -> dict[str, Any]:
    decoded = decode(raw)
    return json.loads(decoded)
