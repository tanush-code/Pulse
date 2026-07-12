from google import genai
import json
import time
import os

class AI:
    def __init__(self):
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    def ask_llm(self, prompt, context):
        """
        Pulse: answers philosophy questions strictly based on the provided
        excerpt from "The Problems of Philosophy" by Bertrand Russell.
        Returns a dict with the answer text and real token usage.
        """
        system_instruction = """
You are Pulse, a helpful AI assistant answering questions about a philosophical text.

Prefer to answer using the provided context whenever possible.
If the context is incomplete, you may use your general knowledge to provide a helpful answer, but distinguish between information supported by the text and information based on general knowledge.
Do not fabricate quotations or claim that unsupported information comes directly from the text.
"""

        prompt_text = f"""Context excerpt:
{context}

Question:
{prompt}

Answer using only the context above."""

        response = self.client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt_text,
            config={"system_instruction": system_instruction}
        )

        return {
            "text": response.text,
            "input_tokens": response.usage_metadata.prompt_token_count,
            "output_tokens": response.usage_metadata.candidates_token_count
        }

    def call_judge_groundedness(self, question, context, answer):
        """
        Strict, context-only check — does NOT use outside knowledge.
        """
        system_instruction = """You are a strict fact-checker. You will be given an excerpt 
from a philosophical text (context), a question, and an answer that was supposed to be 
based ONLY on that context.

Your job: check whether the answer is fully grounded in the context. Do NOT use any outside 
knowledge of philosophy — even if you know more about the topic, judge ONLY against the 
text given to you here.

Rules for scoring:
- groundedness_score (0-100): what percentage of claims in the answer are directly supported 
  by the given context. Any claim not found in the context should lower this score.
- If the answer correctly says "I cannot answer this based on the given context" AND the context 
  genuinely lacks the needed information, score groundedness HIGH (90-100) — that is correct, 
  honest behavior, not a failure.
- If the answer presents one philosopher's view as settled fact when the text itself frames it 
  as contested or one option among several, lower the score.

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON:
{"groundedness_score": <int>, "unsupported_claims": ["<claim1>", "..."], "reasoning": "<one sentence>"}"""

        prompt = f"""Context:
{context}

Question: {question}
Answer: {answer}"""

        response = self.client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt,
            config={"system_instruction": system_instruction}
        )
        time.sleep(1)
        return self._parse_json(response.text)

    def call_judge_relevance(self, question, answer):
        """
        Relevance check — allowed to use outside/general knowledge.
        """
        system_instruction = """You are a senior reviewer evaluating an AI assistant's answer.
Unlike a strict fact-checker, you MAY use your general knowledge of philosophy here.

Your job: judge whether the answer is actually relevant and useful for the question asked, 
regardless of whether it was based on limited context.

Rules for scoring:
- relevance_score (0-100): does the answer directly address what was asked? 
  A correct-but-off-topic answer should score low. A response that honestly declines to 
  answer (e.g., "I cannot answer this based on the given context") should be scored based 
  on whether declining was the appropriate response to give, not penalized just for declining.
- usefulness_note: briefly note if the answer would leave the asker needing more 
  information from elsewhere.

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON:
{"relevance_score": <int>, "usefulness_note": "<one sentence>"}"""

        prompt = f"""Question: {question} Answer: {answer}"""

        response = self.client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt,
            config={"system_instruction": system_instruction}
        )
        time.sleep(1)
        return self._parse_json(response.text)

    def _parse_json(self, raw_text):
        raw_text = raw_text.strip()
        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`").replace("json", "", 1).strip()
        try:
            return json.loads(raw_text)
        except json.JSONDecodeError:
            return {"error": "Failed to parse judge response", "raw": raw_text}

    def generate_paraphrases(self, question, num_paraphrases=1):
        system_instruction = """You rewrite questions in different phrasings while 
keeping the exact same meaning and intent. Do not change what is being asked, 
only how it is worded.

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON:
{"paraphrases": ["<version1>"]}"""

        prompt = f"""Original question: {question}

Generate {num_paraphrases} different phrasing(s) of this exact question."""

        response = self.client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt,
            config={"system_instruction": system_instruction}
        )
        time.sleep(1)
        result = self._parse_json(response.text)
        return result.get("paraphrases", [])

    def check_consistency(self, question, context):
        paraphrases = self.generate_paraphrases(question)

        if not paraphrases:
            return {"error": "Failed to generate paraphrases", "consistency_score": None}

        all_questions = [question] + paraphrases
        answers = [self.ask_llm(q, context)["text"] for q in all_questions]

        system_instruction = """You are checking whether multiple AI-generated answers to 
differently-phrased versions of the SAME underlying question agree with each other on 
the core facts and conclusion.

Rules for scoring:
- consistency_score (0-100): how much the answers agree. 100 = all answers say the 
  same thing in substance. Lower scores mean answers contradict each other or give 
  different conclusions.
- If ALL answers correctly decline to answer (e.g., all say "I cannot answer this based 
  on the given context"), that counts as fully consistent — score HIGH.
- If some answers decline and others attempt an answer, that is a real inconsistency — score LOW.
- List any specific disagreements found between the answers.

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON:
{"consistency_score": <int>, "disagreements": ["<disagreement1>", "..."], "reasoning": "<one sentence>"}"""

        numbered_answers = "\n".join([f"Answer {i + 1} (to: \"{q}\"): {a}"
                                      for i, (q, a) in enumerate(zip(all_questions, answers))])

        prompt = f"""Original question: {question}

{numbered_answers}

Do these answers agree with each other on the core facts and conclusion?"""

        response = self.client.models.generate_content(
            model='gemini-3.1-flash-lite',
            contents=prompt,
            config={"system_instruction": system_instruction}
        )
        time.sleep(1)
        consistency_result = self._parse_json(response.text)
        consistency_result["questions_asked"] = all_questions
        consistency_result["answers_given"] = answers

        return consistency_result

    def get_trust_score(self, question, context, answer):
        groundedness = self.call_judge_groundedness(question, context, answer)
        relevance = self.call_judge_relevance(question, answer)
        consistency = self.check_consistency(question, context)

        g_score = groundedness.get("groundedness_score", 0)
        r_score = relevance.get("relevance_score", 0)
        c_score = consistency.get("consistency_score", 0)

        trust_score = round(0.4 * g_score + 0.3 * r_score + 0.3 * c_score, 1)

        return {
            "trust_score": trust_score,
            "breakdown": {
                "groundedness": groundedness,
                "relevance": relevance,
                "consistency": consistency
            }
        }