#!/usr/bin/env python3
"""
Flask Flashcards API Server
Run this file to start the backend development server
"""

import os
import sys
from dotenv import load_dotenv

# CRITICAL: Load environment variables from .env file BEFORE importing app
load_dotenv()

# Ensure the app directory is in the Python path
sys.path.insert(0, os.path.dirname(__file__))

from app import create_app

# Create app instance
app = create_app()

if __name__ == '__main__':
    # Get configuration from environment
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    debug = app.config.get('DEBUG', False)

    # Print startup information
    print("=" * 60)
    print("🚀 Flask Flashcards API Server")
    print("=" * 60)
    print(f"Environment: {os.environ.get('FLASK_ENV', 'development')}")
    print(f"Debug mode: {debug}")
    print(f"Server: http://{host}:{port}")
    print(f"API Base: http://{host}:{port}/api/v1")
    print(f"Health check: http://{host}:{port}/api/health")
    print("=" * 60)
    print()

    # Run the app
    try:
        app.run(
            host=host,
            port=port,
            debug=debug,
            use_reloader=debug,  # Auto-reload on code changes in debug mode
            threaded=True  # Handle multiple requests concurrently
        )
    except KeyboardInterrupt:
        print("\n\n👋 Shutting down gracefully...")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error starting server: {str(e)}")
        sys.exit(1)
