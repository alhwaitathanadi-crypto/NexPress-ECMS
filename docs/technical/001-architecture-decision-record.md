# Architecture Decision Record (ADR): Technology Stack Choice

## 1. Context
تهدف هذه الوثيقة إلى توثيق سبب اختيار التقنيات الأساسية للمشروع (لوحة تحكم الأخبار المدعومة بالذكاء الاصطناعي). كانت هناك بدائل أخرى مطروحة، ولكن كان لا بد من تحديد حزمة تقنية تتماشى مع المتطلبات: القدرة على التكامل السلس، اختبارات قوية، استقرار وسهولة في الصيانة.

## 2. Decision: Backend
**القرار:** استخدام **NestJS** بدلاً من Python (Django/FastAPI).
**الأسباب:**
- بيئة عمل صارمة (Strict Architecture) تعتمد على TypeScript بالكامل، مما يمنع الأخطاء الشائعة (Type Safety).
- توحيد لغة التطوير (JavaScript/TypeScript) بين الـ Frontend والـ Backend مما يسهل على المطورين العمل في القسمين (Full-stack alignment).
- دعم مدمج قوي للاختبارات (Jest)، الـ Dependency Injection، وإنشاء الـ Swagger Documentation تلقائياً.

## 3. Decision: Database
**القرار:** استخدام **PostgreSQL** مع **TypeORM**.
**الأسباب:**
- PostgreSQL من أفضل قواعد البيانات العلائقية مفتوحة المصدر، وتدعم الـ JSONB لتخزين البيانات غير المهيكلة (محتوى AI أو Metadata).
- TypeORM يتكامل بشكل ممتاز مع NestJS ويوفر نظام جيد لإدارة الـ Migrations والـ Entities باستخدام TypeScript Decorators.

## 4. Decision: Frontend
**القرار:** استخدام **Next.js** (React).
**الأسباب:**
- أداء عالي وسرعة في عرض الواجهات التفاعلية لمعالجة الكثير من البيانات (Listings، Editors، Dashboards).
- بيئة واسعة من المكتبات للتعامل مع معالجة النصوص وحقول الإدخال الغنية (Rich Text Editors).

## 5. Consequences
- **إيجابيات:** توحيد بيئة العمل بالـ TypeScript سيقلل من تكلفة التبديل بين الـ Backend و Frontend، وسيزيد من جودة الكود.
- **سلبيات أو تحديات:** بعض مسارات الذكاء الاصطناعي قد تحتاج إلى أدوات خاصة בـ Python في المستقبل. إذا دعت الحاجة القصوى لذلك، يمكن عزل خدمات المعالجة العميقة في Microservice مكتوب بـ Python والتخاطب معه عبر API من NestJS.
