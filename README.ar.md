<p align="center">
  <img src="brand/svg/hronika-banner.svg" alt="hronika" width="100%" />
</p>

<h2 align="center">التحكم في الإصدارات لوكلاء الذكاء الاصطناعي.</h2>

<p align="center"><a href="README.md">English</a> · العربية</p>

<div dir="rtl">

يحفظ Hronika كل استدعاء للنموذج وكل استدعاء لأداة على هيئة نقطة حفظ (checkpoint). إذا أصبح سياق الوكيل مشوشًا أو طويلًا جدًا، يمكنك الرجوع إلى نقطة حفظ سابقة.

## المحتويات

- [البدء السريع](#البدء-السريع)
- [حزمة TypeScript](#حزمة-typescript)
- [مرجع الـ API](#مرجع-الـ-api)

## التثبيت

```bash
npm install hronika
```

يتطلب Node.js 20 أو أحدث.

## البدء السريع

من [منصة Hronika](https://app.hronika.io)، أنشئ مفتاح API ومشروعًا، ثم احفظهما في ملف `.env`:

```bash
HRONIKA_API_KEY=sk-your-key
HRONIKA_PROJECT_ID=your-project-id
```

تقرأ الدالة `createHronika()` هذا الملف. أول عملية حفظ تنشئ الوكيل داخل هذا المشروع.

مثال بلغة TypeScript

</div>

```ts
import { createHronika } from "hronika";

const hronika = createHronika();

await hronika.save({
  agentId: "super-bot",
  type: "inference_request",
  parameters: {
    model: "claude-opus-5-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: "What is the capital of France?" }],
  },
});

await hronika.save({
  agentId: "super-bot",
  type: "inference_result",
  result: { content: [{ type: "text", text: "Paris." }] },
});

await hronika.undo("super-bot");
await hronika.redo("super-bot");
```

<div dir="rtl">

## حزمة TypeScript

[حزمة TypeScript](sdks/typescript/README.md) · [البدء السريع](https://docs.hronika.io/docs/quickstart)

## مرجع الـ API

يمكنك استخدام واجهة HTTP من أي لغة: [مرجع الـ API](https://docs.hronika.io/docs/api-reference).

الأدلة: [docs.hronika.io](https://docs.hronika.io/docs)

## الرخصة

[MIT](LICENSE)

</div>
