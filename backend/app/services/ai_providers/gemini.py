"""
Gemini AI Provider
Handles all interactions with Google's Gemini AI
Supports both old (google-generativeai) and new (google-genai) SDKs
"""

from app.config import Config
from app.services.ai_providers.base import BaseAIProvider
from app.services.ai_prompts import get_prompt
import json
import re
import os


class GeminiProvider(BaseAIProvider):
    """Google Gemini AI Provider Implementation"""

    def __init__(self):
        super().__init__()
        
        if not Config.GEMINI_API_KEY:
            self.model = None
            self.sdk_type = None
            self.genai = None
            self.client = None
            return
        
        # Try new SDK first (google-genai)
        try:
            from google import genai as new_genai
            self.client = new_genai.Client(api_key=Config.GEMINI_API_KEY)
            self.model = 'gemini-2.0-flash-exp'
            self.sdk_type = 'new'
            self.genai = None
            print("✓ Gemini Provider using NEW SDK (google-genai)")
        except (ImportError, AttributeError):
            # Fall back to old SDK (google-generativeai)
            try:
                import google.generativeai as old_genai
                old_genai.configure(api_key=Config.GEMINI_API_KEY)
                self.genai = old_genai
                self.model = old_genai.GenerativeModel(
                    "gemini-2.0-flash-exp",
                    generation_config={
                        "temperature": 0.7,
                        "top_p": 0.95,
                        "top_k": 40,
                        "max_output_tokens": 8192,
                    }
                )
                self.sdk_type = 'old'
                self.client = None
                print("✓ Gemini Provider using OLD SDK (google-generativeai)")
            except ImportError:
                self.model = None
                self.sdk_type = None
                self.genai = None
                self.client = None
                print("✗ No Gemini SDK available")

    def is_available(self) -> bool:
        """Check if Gemini is configured and available"""
        return Config.GEMINI_API_KEY is not None and self.model is not None

    def _generate_content(self, prompt_parts, stream=False):
        """Unified method to generate content with either SDK"""
        if self.sdk_type == 'new':
            # New SDK
            if stream:
                return self.client.models.generate_content_stream(
                    model=self.model,
                    contents=prompt_parts if isinstance(prompt_parts, list) else [prompt_parts]
                )
            else:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt_parts if isinstance(prompt_parts, list) else [prompt_parts]
                )
                return response
        else:
            # Old SDK
            if stream:
                return self.model.generate_content(prompt_parts, stream=True)
            else:
                return self.model.generate_content(prompt_parts)

    def _get_response_text(self, response):
        """Extract text from response regardless of SDK"""
        if self.sdk_type == 'new':
            return response.text if hasattr(response, 'text') else ''
        else:
            return response.text if hasattr(response, 'text') else ''

    def generate_flashcards(self, topic, count, difficulty, additional_context=None):
        """Generate flashcards using Gemini"""
        if not self.is_available():
            return []

        try:
            prompt = get_prompt("generate_cards").format(
                count=count,
                topic=topic,
                difficulty=difficulty,
                additional_context=additional_context or "No additional context provided",
            )

            response = self._generate_content(prompt)
            response_text = self._get_response_text(response)

            if not response_text:
                return []

            cards = self._parse_flashcard_response(response_text)
            return cards

        except Exception as e:
            print(f"Gemini generate_flashcards error: {e}")
            return []

    def enhance_card(self, front_text, back_text, enhancement_type):
        """Enhance flashcard content"""
        if not self.is_available():
            return None

        try:
            prompt = get_prompt("enhance_card").format(
                front_text=front_text,
                back_text=back_text,
                enhancement_type=enhancement_type,
            )

            response = self._generate_content(prompt)
            response_text = self._get_response_text(response)

            if not response_text:
                return None

            result = self._parse_json_response(response_text)
            return result

        except Exception as e:
            print(f"Gemini enhance_card error: {e}")
            return None

    def generate_hint(self, card_front, card_back, previous_attempts):
        """Generate hint for flashcard"""
        if not self.is_available():
            return "Hints unavailable"

        try:
            prompt = get_prompt("generate_hint").format(
                card_front=card_front,
                card_back=card_back,
                previous_attempts=previous_attempts,
            )

            response = self._generate_content(prompt)
            response_text = self._get_response_text(response)

            if not response_text:
                return "Unable to generate hint"

            return response_text.strip()

        except Exception as e:
            print(f"Gemini generate_hint error: {e}")
            return "Hint generation failed"

    def suggest_tags(self, card_front, card_back, max_tags):
        """Suggest tags for flashcard"""
        if not self.is_available():
            return []

        try:
            prompt = get_prompt("suggest_tags").format(
                card_front=card_front, card_back=card_back, max_tags=max_tags
            )

            response = self._generate_content(prompt)
            response_text = self._get_response_text(response)

            if not response_text:
                return []

            tags = self._parse_json_response(response_text)
            return tags if isinstance(tags, list) else []

        except Exception as e:
            print(f"Gemini suggest_tags error: {e}")
            return []

    def generate_text(self, prompt: str, max_retries: int = 3) -> str:
        """General text generation method for custom prompts"""
        if not self.is_available():
            return ""

        for attempt in range(max_retries + 1):
            try:
                response = self._generate_content(prompt)
                response_text = self._get_response_text(response)

                if not response_text:
                    if attempt < max_retries:
                        print(f"Empty response, retrying... (attempt {attempt + 1}/{max_retries})")
                        continue
                    return ""

                response_text = response_text.strip()

                if len(response_text) > 5000:
                    if self._has_basic_json_structure(response_text):
                        return response_text
                    else:
                        if attempt < max_retries:
                            continue
                        return response_text
                else:
                    if self._is_valid_json_structure(response_text):
                        return response_text
                    else:
                        if attempt < max_retries:
                            continue
                        return response_text

            except Exception as e:
                print(f"Gemini generate_text error (attempt {attempt + 1}/{max_retries}): {e}")
                if attempt < max_retries:
                    continue
                return ""

        return ""

    def generate_chat_response(self, user_message: str, conversation_history: list = None,
                              system_prompt: str = None, image_path: str = None) -> dict:
        """Generate a chat response with optional image support"""
        if not self.is_available():
            return {
                'text': 'AI service is not available',
                'tokens_used': 0,
                'model': 'none'
            }

        try:
            prompt_parts = []

            # Handle image upload
            if image_path and os.path.exists(image_path):
                try:
                    if self.sdk_type == 'new':
                        uploaded_file = self.client.files.upload(path=image_path)
                        prompt_parts.append(uploaded_file)
                    else:
                        uploaded_file = self.genai.upload_file(image_path)
                        prompt_parts.append(uploaded_file)
                except Exception as e:
                    print(f"Error uploading image: {e}")

            # Build prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\nUser: {user_message}"
            else:
                full_prompt = user_message

            prompt_parts.append(full_prompt)

            # Generate response
            if conversation_history:
                # TODO: Implement conversation history for new SDK
                if self.sdk_type == 'old':
                    chat = self.model.start_chat(history=conversation_history)
                    response = chat.send_message(prompt_parts)
                else:
                    response = self._generate_content(prompt_parts)
            else:
                response = self._generate_content(prompt_parts)

            response_text = self._get_response_text(response)

            if not response_text:
                return {
                    'text': 'Unable to generate response',
                    'tokens_used': 0,
                    'model': 'gemini-2.0-flash-exp'
                }

            tokens_used = self.estimate_tokens(full_prompt + response_text)

            return {
                'text': response_text.strip(),
                'tokens_used': tokens_used,
                'model': 'gemini-2.0-flash-exp'
            }

        except Exception as e:
            print(f"Gemini chat error: {e}")
            import traceback
            traceback.print_exc()
            return {
                'text': f'Error generating response: {str(e)}',
                'tokens_used': 0,
                'model': 'gemini-2.0-flash-exp',
                'error': str(e)
            }

    def generate_with_file(self, prompt: str, file_uri: str, conversation_history: list = None,
                          system_prompt: str = None) -> dict:
        """Generate a chat response with document context using Gemini File API"""
        if not self.is_available():
            return {
                'text': 'AI service is not available',
                'tokens_used': 0,
                'model': 'none'
            }

        try:
            # Get file from Gemini
            file_name = file_uri.split('/')[-1] if '/' in file_uri else file_uri
            
            if self.sdk_type == 'new':
                file = self.client.files.get(name=file_name)
            else:
                file = self.genai.get_file(file_name)

            # Build prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\nUser: {prompt}"
            else:
                full_prompt = prompt

            # Generate with file
            if conversation_history and self.sdk_type == 'old':
                chat = self.model.start_chat(history=conversation_history)
                response = chat.send_message([file, full_prompt])
            else:
                response = self._generate_content([file, full_prompt])

            response_text = self._get_response_text(response)

            if not response_text:
                return {
                    'text': 'Unable to generate response',
                    'tokens_used': 0,
                    'model': 'gemini-2.0-flash-exp'
                }

            tokens_used = self.estimate_tokens(full_prompt + response_text)

            return {
                'text': response_text.strip(),
                'tokens_used': tokens_used,
                'model': 'gemini-2.0-flash-exp'
            }

        except Exception as e:
            print(f"Gemini file chat error: {e}")
            import traceback
            traceback.print_exc()
            return {
                'text': f'Error accessing document or generating response: {str(e)}',
                'tokens_used': 0,
                'model': 'gemini-2.0-flash-exp',
                'error': str(e)
            }

    def generate_chat_response_stream(self, user_message: str, conversation_history: list = None,
                                     system_prompt: str = None, image_path: str = None):
        """Generate a streaming chat response"""
        if not self.is_available():
            yield {
                'text': 'AI service is not available',
                'done': True,
                'tokens_used': 0,
                'model': 'none',
                'error': True
            }
            return

        try:
            prompt_parts = []

            if image_path and os.path.exists(image_path):
                try:
                    if self.sdk_type == 'new':
                        uploaded_file = self.client.files.upload(path=image_path)
                        prompt_parts.append(uploaded_file)
                    else:
                        uploaded_file = self.genai.upload_file(image_path)
                        prompt_parts.append(uploaded_file)
                except Exception as e:
                    print(f"Error uploading image: {e}")

            if system_prompt:
                full_prompt = f"{system_prompt}\n\nUser: {user_message}"
            else:
                full_prompt = user_message

            prompt_parts.append(full_prompt)

            response_stream = self._generate_content(prompt_parts, stream=True)

            accumulated_text = ""
            for chunk in response_stream:
                chunk_text = self._get_response_text(chunk)
                if chunk_text:
                    accumulated_text += chunk_text
                    yield {
                        'text': chunk_text,
                        'done': False,
                        'accumulated': accumulated_text,
                        'tokens_used': 0,
                        'model': 'gemini-2.0-flash-exp'
                    }

            tokens_used = self.estimate_tokens(full_prompt + accumulated_text)
            yield {
                'text': '',
                'done': True,
                'accumulated': accumulated_text,
                'tokens_used': tokens_used,
                'model': 'gemini-2.0-flash-exp'
            }

        except Exception as e:
            print(f"Gemini streaming error: {e}")
            yield {
                'text': f'Error generating response: {str(e)}',
                'done': True,
                'tokens_used': 0,
                'model': 'gemini-2.0-flash-exp',
                'error': True
            }

    def generate_with_file_stream(self, prompt: str, file_uri: str, conversation_history: list = None,
                                  system_prompt: str = None):
        """Generate a streaming chat response with document context"""
        if not self.is_available():
            yield {
                'text': 'AI service is not available',
                'done': True,
                'tokens_used': 0,
                'model': 'none',
                'error': True
            }
            return

        try:
            file_name = file_uri.split('/')[-1] if '/' in file_uri else file_uri
            
            if self.sdk_type == 'new':
                file = self.client.files.get(name=file_name)
            else:
                file = self.genai.get_file(file_name)

            if system_prompt:
                full_prompt = f"{system_prompt}\n\nUser: {prompt}"
            else:
                full_prompt = prompt

            response_stream = self._generate_content([file, full_prompt], stream=True)

            accumulated_text = ""
            for chunk in response_stream:
                chunk_text = self._get_response_text(chunk)
                if chunk_text:
                    accumulated_text += chunk_text
                    yield {
                        'text': chunk_text,
                        'done': False,
                        'accumulated': accumulated_text,
                        'tokens_used': 0,
                        'model': 'gemini-2.0-flash-exp'
                    }

            tokens_used = self.estimate_tokens(full_prompt + accumulated_text)
            yield {
                'text': '',
                'done': True,
                'accumulated': accumulated_text,
                'tokens_used': tokens_used,
                'model': 'gemini-2.0-flash-exp'
            }

        except Exception as e:
            print(f"Gemini file streaming error: {e}")
            yield {
                'text': f'Error: {str(e)}',
                'done': True,
                'tokens_used': 0,
                'model': 'gemini-2.0-flash-exp',
                'error': True
            }

    def _has_basic_json_structure(self, text: str) -> bool:
        """Quick check for basic JSON structure"""
        if not text:
            return False

        json_text = self._extract_json_from_markdown(text)

        if not json_text.strip():
            return False

        if json_text.count('{') != json_text.count('}'):
            return False
        if json_text.count('[') != json_text.count(']'):
            return False

        json_text = json_text.strip()
        if json_text.startswith('{') and json_text.endswith('}'):
            return True
        if json_text.startswith('[') and json_text.endswith(']'):
            return True

        return False

    def _is_valid_json_structure(self, text: str) -> bool:
        """Full validation to check if text is valid JSON"""
        if not text:
            return False

        json_text = self._extract_json_from_markdown(text)

        if not self._has_basic_json_structure(json_text):
            return False

        try:
            json.loads(json_text)
            return True
        except:
            return False

    def _extract_json_from_markdown(self, text: str) -> str:
        """Extract JSON from markdown code blocks"""
        if "```json" in text:
            match = re.search(r'```json\s*(.*?)\s*```', text, re.DOTALL)
            if match:
                return match.group(1)
        elif "```" in text:
            match = re.search(r'```\s*(.*?)\s*```', text, re.DOTALL)
            if match:
                return match.group(1)

        return text.strip()

    def _parse_flashcard_response(self, response_text):
        """Parse flashcard JSON response"""
        try:
            json_text = self._extract_json_from_markdown(response_text)
            data = json.loads(json_text)

            if isinstance(data, list):
                cards = data
            elif isinstance(data, dict) and "cards" in data:
                cards = data["cards"]
            else:
                return []

            valid_cards = []
            for card in cards:
                if isinstance(card, dict) and "front" in card and "back" in card:
                    valid_cards.append({"front": card["front"], "back": card["back"]})

            return valid_cards

        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            print(f"Response was: {response_text[:500]}")
            return []
        except Exception as e:
            print(f"Parse flashcard error: {e}")
            return []

    def _parse_json_response(self, response_text):
        """General JSON parsing helper"""
        try:
            json_text = self._extract_json_from_markdown(response_text)
            return json.loads(json_text)

        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            print(f"Response was: {response_text[:500]}")
            return None
        except Exception as e:
            print(f"General parse error: {e}")
            return None