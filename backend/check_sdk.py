# Run this in your backend directory: python check_sdk.py
import sys

print("=== SDK Diagnostic ===\n")

# Check Python
print(f"Python: {sys.version}")
print(f"Python executable: {sys.executable}\n")

# Check OLD SDK
try:
    import google.generativeai as genai

    print(f"✓ google-generativeai: {genai.__version__}")
    print(f"  Has upload_file: {hasattr(genai, 'upload_file')}")
    print(f"  Location: {genai.__file__}")
except ImportError as e:
    print(f"✗ google-generativeai: Not installed ({e})")
except Exception as e:
    print(f"✗ google-generativeai: Error - {e}")

print()

# Check NEW SDK
try:
    from google import genai as new_genai

    print(f"✓ google-genai: Installed")
    print(f"  Has Client: {hasattr(new_genai, 'Client')}")
except ImportError:
    print(f"✗ google-genai: Not installed")
except Exception as e:
    print(f"✗ google-genai: Error - {e}")

print()

# Check API Key
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
print(f"API Key configured: {'Yes' if api_key else 'No'}")
if api_key:
    print(f"  Key length: {len(api_key)} chars")
    print(f"  Starts with: {api_key[:10]}...")
