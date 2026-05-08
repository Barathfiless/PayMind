"""
PayMind AI Engine – Redis Cache Service
"""
import json
import os
import redis.asyncio as aioredis
from loguru import logger
from typing import Any, Optional


class CacheService:
    def __init__(self):
        self._client: Optional[aioredis.Redis] = None
        self._enabled = False
        self._connect()

    def _connect(self):
        try:
            self._client = aioredis.Redis(
                host=os.getenv("REDIS_HOST", "localhost"),
                port=int(os.getenv("REDIS_PORT", 6379)),
                password=os.getenv("REDIS_PASSWORD", None),
                decode_responses=True,
                socket_connect_timeout=2
            )
            self._enabled = True
            logger.info("Redis cache connected.")
        except Exception as e:
            logger.warning(f"Redis unavailable, caching disabled: {e}")
            self._enabled = False

    async def get(self, key: str) -> Optional[Any]:
        if not self._enabled:
            return None
        try:
            val = await self._client.get(key)
            return json.loads(val) if val else None
        except Exception as e:
            logger.warning(f"Cache GET error: {e}")
            return None

    async def set(self, key: str, value: Any, ttl: int = 300):
        if not self._enabled:
            return
        try:
            await self._client.setex(key, ttl, json.dumps(value, default=str))
        except Exception as e:
            logger.warning(f"Cache SET error: {e}")

    async def delete(self, key: str):
        if not self._enabled:
            return
        try:
            await self._client.delete(key)
        except Exception as e:
            logger.warning(f"Cache DELETE error: {e}")
