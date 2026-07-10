"""
C2 Phantom | 2026
__main__.py

Entry point for running the server directly: python -m app
"""

import uvicorn
from app.config import settings


def main() -> None:
    """
    Launch uvicorn with settings from config
    """
    uvicorn.run(
        "app:create_app",
        factory=True,
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.RELOAD,
        log_level=settings.LOG_LEVEL.lower(),
    )


if __name__ == "__main__":
    main()
