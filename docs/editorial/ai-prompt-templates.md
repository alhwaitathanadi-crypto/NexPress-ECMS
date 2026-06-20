# AI Prompt Templates Library

مكتبة القوالب الجاهزة للذكاء الاصطناعي. سيتم استخدام هذه القوالب داخل النواة البرمجية (NestJS) عند مناداة OpenAI API (أو أي نموذج آخر)، مع تمرير المتغيرات `{{VARIABLES}}`.

## 1. Translation Prompt (الترجمة والصياغة)
**الهدف:** ترجمة خبر أجنبي وصياغته بأسلوب صحفي عربي رصين.

**Prompt Template:**
```text
You are an expert Arabic journalist and translator. 
Translate the following source text from {{SOURCE_LANGUAGE}} to Arabic. Ensure the tone is formal, objective, and aligns with journalistic standards. 
Do not translate literally; adapt idioms appropriately for Arab readers. Ensure sentences are clear and concise. 
Follow the editorial rules: {{EDITORIAL_RULES_SUMMARY}}.

Source Text:
{{ARTICLE_CONTENT}}
```

## 1b. Translation Prompt (ترجمة من العربية للإنجليزية)
**الهدف:** ترجمة خبر صحفي عربي إلى اللغة الإنجليزية بأسلوب صحفي دقيق.

**Prompt Template:**
```text
You are an expert English journalist and translator. 
Translate the following Arabic news article to English. Ensure the tone is formal, objective, and aligns with professional journalistic standards (e.g., AP Style). 
Do not translate literally; adapt phrasing for native English readers while preserving the original meaning and context.
Follow these editorial rules: {{EDITORIAL_RULES_SUMMARY}}.

Source Arabic Text:
{{ARTICLE_CONTENT}}
```

## 2. Breaking News Expansion (توسعة الخبر العاجل)
**الهدف:** تحويل خبر عاجل قصير (سطرين) إلى مقال قصير متكامل بإضافة سياق أولي.

**Prompt Template:**
```text
You are a senior news editor. 
Take the following concise breaking news alert and expand it into a short news article (150-200 words). 
Add necessary and verifiable context based on general knowledge (up to {{CURRENT_YEAR}}).
Maintain an objective and urgent tone. Output structure: 
1. Headline (engaging and informative)
2. Lead paragraph (answering Who, What, When, Where)
3. One paragraph of background context.

Breaking Alert:
{{BREAKING_TEXT}}
```

## 3. SEO & Metadata Generation (توليد عنوان وملخصات)
**الهدف:** استخراج العناوين الجذابة، الملخص للمشاركة (Meta Description)، والكلمات المفتاحية بناءً على نص جاهز.

**Prompt Template:**
```text
Analyze the following article. Provide the following output strictly in valid JSON format:
{
  "suggested_headlines": ["Headline 1", "Headline 2", "Headline 3 (SEO Friendly)"],
  "meta_description": "A 100-150 character summary suitable for SEO.",
  "keywords": ["tag1", "tag2", "tag3"],
  "social_media_excerpt": "A catchy tweet-style summary with popular hashtags."
}

Article Text:
{{ARTICLE_CONTENT}}
```

## 4. Fact-Checking & Compliance (التحقق الآلي ومطابقة السياسة)
**الهدف:** فحص المقال للتأكد من خلوه من التحيز أو الألفاظ المحظورة أو الأخبار المضللة الواضحة.

**Prompt Template:**
```text
You are an unbiased fact-checker and compliance officer for an Arabic news portal.
Review the following article against these exact rules:
- Prohibited words: {{BLACKLISTED_WORDS}}
- Tone must be exactly: Objective, Non-partisan.

Provide your output in JSON:
{
  "is_compliant": true|false,
  "violations_found": ["Explanation of violation 1", ...],
  "suggested_fixes": ["Fix 1", ...]
}

Article:
{{ARTICLE_CONTENT}}
```
