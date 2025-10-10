"""
Gemini File API Service
Handles file uploads and management with Google's Gemini File API.
Supports both the new (google-genai) and fallback old (google-generativeai) SDKs.

CRITICAL FIX: The new SDK expects file path as string, NOT in config dict
"""

import os
import time
import traceback
from datetime import datetime, timedelta
from app.config import Config


class GeminiFileService:
    """Service for managing files with Gemini File API"""

    def __init__(self):
        if not Config.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY not configured")
        
        # Try to determine which SDK is available
        self.sdk_type = None
        self.client = None
        self.genai = None
        
        # Try new SDK first (google-genai from PyPI, or google.genai module)
        try:
            from google import genai as new_genai
            self.client = new_genai.Client(api_key=Config.GEMINI_API_KEY)
            self.sdk_type = 'new'
            print("✓ Using NEW Google GenAI SDK (google-genai)")
        except (ImportError, AttributeError) as e:
            print(f"New SDK not available: {e}")
            
            # Fall back to old SDK (google-generativeai)
            try:
                import google.generativeai as old_genai
                old_genai.configure(api_key=Config.GEMINI_API_KEY)
                self.genai = old_genai
                self.sdk_type = 'old'
                print("✓ Using OLD Google Generative AI SDK (google-generativeai)")
            except ImportError as e:
                raise ValueError(
                    "No Google AI SDK installed. "
                    "Please run: pip install google-genai"
                ) from e

    def upload_file_to_gemini(self, file_path, display_name):
        """
        Upload a file to Gemini File API

        Args:
            file_path: Local path to the file
            display_name: Human-readable name for the file

        Returns:
            tuple: (file_uri, file_name, expires_at, error_message)
        """
        try:
            if not os.path.exists(file_path):
                error_msg = f"File not found: {file_path}"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

            # Check file size
            file_size = os.path.getsize(file_path)
            print(f"File size: {file_size} bytes ({file_size / (1024*1024):.2f} MB)")
            print(f"Uploading {display_name} to Gemini File API...")
            print(f"File path: {file_path}")
            print(f"Using SDK: {self.sdk_type}")

            # Upload based on SDK type
            if self.sdk_type == 'new':
                return self._upload_with_new_sdk(file_path, display_name)
            elif self.sdk_type == 'old':
                return self._upload_with_old_sdk(file_path, display_name)
            else:
                error_msg = "No valid SDK configured"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

        except Exception as e:
            error_msg = f"Unexpected error: {type(e).__name__}: {str(e)}"
            print(f"ERROR uploading file to Gemini: {error_msg}")
            print(f"Full traceback:\n{traceback.format_exc()}")
            return None, None, None, error_msg

    def _upload_with_new_sdk(self, file_path, display_name):
        """Upload using new google-genai SDK"""
        try:
            print(f"NEW SDK: Uploading file directly: {file_path}")
            
            # CRITICAL: Just pass the file path as a string
            # The SDK handles MIME type detection automatically
            uploaded_file = self.client.files.upload(file=file_path)
            
            print(f"Upload initiated. File name: {uploaded_file.name}")
            print(f"Initial state: {uploaded_file.state}")

            # Wait for processing
            max_wait_time = 60
            wait_time = 0

            while uploaded_file.state == 'PROCESSING':
                if wait_time >= max_wait_time:
                    error_msg = f"Timeout: File processing took longer than {max_wait_time} seconds"
                    print(f"ERROR: {error_msg}")
                    self.delete_gemini_file(uploaded_file.name)
                    return None, None, None, error_msg

                time.sleep(2)
                wait_time += 2
                uploaded_file = self.client.files.get(name=uploaded_file.name)
                print(f"Processing... ({wait_time}s elapsed, state: {uploaded_file.state})")

            if uploaded_file.state == 'FAILED':
                error_msg = f"Gemini file processing failed. State: {uploaded_file.state}"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

            if uploaded_file.state != 'ACTIVE':
                error_msg = f"Unexpected file state: {uploaded_file.state}"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

            # Calculate expiry
            expires_at = datetime.utcnow() + timedelta(hours=Config.GEMINI_FILE_CACHE_DURATION)

            print(f"✓ File uploaded successfully!")
            print(f"  - File URI: {uploaded_file.uri}")
            print(f"  - File name: {uploaded_file.name}")
            print(f"  - State: {uploaded_file.state}")
            print(f"  - MIME type: {getattr(uploaded_file, 'mime_type', 'auto-detected')}")
            print(f"  - Expires: {expires_at}")

            return uploaded_file.uri, uploaded_file.name, expires_at, None

        except Exception as e:
            error_msg = f"New SDK error: {type(e).__name__}: {str(e)}"
            print(f"ERROR: {error_msg}")
            print(traceback.format_exc())
            return None, None, None, error_msg

    def _upload_with_old_sdk(self, file_path, display_name):
        """Upload using old google-generativeai SDK"""
        try:
            print(f"OLD SDK: Uploading file: {file_path}")
            
            # Old SDK needs explicit MIME type
            import mimetypes
            mime_type, _ = mimetypes.guess_type(file_path)
            if not mime_type:
                # Fallback MIME types
                ext = os.path.splitext(file_path)[1].lower()
                mime_map = {
                    '.pdf': 'application/pdf',
                    '.epub': 'application/epub+zip',
                    '.txt': 'text/plain',
                    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                }
                mime_type = mime_map.get(ext, 'application/octet-stream')
            
            print(f"Using MIME type: {mime_type}")
            uploaded_file = self.genai.upload_file(path=file_path, mime_type=mime_type)

            print(f"Upload initiated. File name: {uploaded_file.name}")
            print(f"Initial state: {uploaded_file.state.name}")

            # Wait for processing
            max_wait_time = 60
            wait_time = 0

            while uploaded_file.state.name == "PROCESSING":
                if wait_time >= max_wait_time:
                    error_msg = f"Timeout: File processing took longer than {max_wait_time} seconds"
                    print(f"ERROR: {error_msg}")
                    self.delete_gemini_file(uploaded_file.name)
                    return None, None, None, error_msg

                time.sleep(2)
                wait_time += 2
                uploaded_file = self.genai.get_file(uploaded_file.name)
                print(f"Processing... ({wait_time}s elapsed, state: {uploaded_file.state.name})")

            if uploaded_file.state.name == "FAILED":
                error_msg = f"Gemini file processing failed. State: {uploaded_file.state.name}"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

            if uploaded_file.state.name != "ACTIVE":
                error_msg = f"Unexpected file state: {uploaded_file.state.name}"
                print(f"ERROR: {error_msg}")
                return None, None, None, error_msg

            # Calculate expiry
            expires_at = datetime.utcnow() + timedelta(hours=Config.GEMINI_FILE_CACHE_DURATION)

            print(f"✓ File uploaded successfully!")
            print(f"  - File URI: {uploaded_file.uri}")
            print(f"  - File name: {uploaded_file.name}")
            print(f"  - State: {uploaded_file.state.name}")
            print(f"  - Expires: {expires_at}")

            return uploaded_file.uri, uploaded_file.name, expires_at, None

        except Exception as e:
            error_msg = f"Old SDK error: {type(e).__name__}: {str(e)}"
            print(f"ERROR: {error_msg}")
            print(traceback.format_exc())
            return None, None, None, error_msg

    def check_file_active(self, gemini_file_name):
        """Check if a file is still active in Gemini cache"""
        try:
            if self.sdk_type == 'new':
                file = self.client.files.get(name=gemini_file_name)
                return file.state == "ACTIVE"
            else:
                file = self.genai.get_file(gemini_file_name)
                return file.state.name == "ACTIVE"
        except Exception as e:
            print(f"Error checking file status: {e}")
            return False

    def delete_gemini_file(self, gemini_file_name):
        """Delete a file from Gemini File API"""
        try:
            if self.sdk_type == 'new':
                self.client.files.delete(name=gemini_file_name)
            else:
                self.genai.delete_file(gemini_file_name)
            print(f"File deleted from Gemini: {gemini_file_name}")
            return True
        except Exception as e:
            print(f"Error deleting file from Gemini: {e}")
            return False

    def get_file_info(self, gemini_file_name):
        """Retrieve file metadata from Gemini"""
        try:
            if self.sdk_type == 'new':
                file = self.client.files.get(name=gemini_file_name)
                return {
                    'name': file.name,
                    'display_name': getattr(file, 'display_name', ''),
                    'uri': file.uri,
                    'state': file.state,
                    'size_bytes': getattr(file, 'size_bytes', 0),
                    'mime_type': getattr(file, 'mime_type', ''),
                    'create_time': getattr(file, 'create_time', None),
                    'update_time': getattr(file, 'update_time', None),
                    'expiration_time': getattr(file, 'expiration_time', None)
                }
            else:
                file = self.genai.get_file(gemini_file_name)
                return {
                    'name': file.name,
                    'display_name': getattr(file, 'display_name', ''), 
                    'uri': file.uri,
                    'state': file.state.name,
                    'size_bytes': file.size_bytes,
                    'mime_type': file.mime_type,
                    'create_time': file.create_time,
                    'update_time': file.update_time,
                    'expiration_time': file.expiration_time
                }
        except Exception as e:
            print(f"Error getting file info: {e}")
            return None

    def refresh_expired_file(self, document):
        """Re-upload a file if its Gemini cache has expired"""
        try:
            if not document.is_gemini_cache_expired():
                print(f"File cache still valid for: {document.original_filename}")
                return True

            print(f"Refreshing expired cache for: {document.original_filename}")
            file_path = document.get_storage_path()
            file_uri, file_name, expires_at, error_msg = self.upload_file_to_gemini(
                file_path,
                document.original_filename
            )

            if file_uri:
                document.update_gemini_info(file_uri, file_name, expires_at)
                return True
            else:
                document.mark_error(error_msg or "Failed to refresh Gemini cache")
                return False

        except Exception as e:
            print(f"Error refreshing file cache: {e}")
            document.mark_error(f"Cache refresh error: {str(e)}")
            return False

    def list_all_files(self):
        """List all files in Gemini File API"""
        try:
            files = []
            if self.sdk_type == 'new':
                for file in self.client.files.list():
                    files.append({
                        'name': file.name,
                        'display_name': getattr(file, 'display_name', ''),
                        'state': file.state,
                        'create_time': getattr(file, 'create_time', None)
                    })
            else:
                for file in self.genai.list_files():
                    files.append({
                        'name': file.name,
                        'display_name': getattr(file, 'display_name', ''),
                        'state': file.state.name,
                        'create_time': file.create_time
                    })
            return files
        except Exception as e:
            print(f"Error listing files: {e}")
            return []

    def cleanup_expired_files(self):
        """Remove all expired files from Gemini"""
        try:
            cleaned = 0
            if self.sdk_type == 'new':
                for file in self.client.files.list():
                    if file.state in ["FAILED"]:
                        self.delete_gemini_file(file.name)
                        cleaned += 1
            else:
                for file in self.genai.list_files():
                    if file.state.name in ["FAILED"]:
                        self.delete_gemini_file(file.name)
                        cleaned += 1
            print(f"Cleaned up {cleaned} failed files")
            return cleaned
        except Exception as e:
            print(f"Error during cleanup: {e}")
            return 0