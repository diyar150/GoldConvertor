(function (root, factory) {
    const invoiceMaker = factory(root);
    if (typeof module === 'object' && module.exports) {
        module.exports = invoiceMaker;
    } else {
        root.InvoiceMaker = invoiceMaker;
    }

    if (root.document) invoiceMaker.initialize(root.document);
})(globalThis, function (root) {
    const STORAGE_KEYS = {
        business: 'mytools-invoice-business',
        invoiceNumber: 'mytools-invoice-current-number'
    };
    const DEFAULT_INVOICE_NUMBER = 1001;
    const MAX_LOGO_SIZE = 1024 * 1024;
    const EXPORT_WIDTH = 794;
    const EXPORT_HEIGHT = Math.floor(EXPORT_WIDTH * 297 / 210);

    const translations = {
        ku: {
            documentTitle: 'دروستکەری پسووڵە | MyTools',
            eyebrow: 'دروستکەری پسووڵە',
            subtitle: 'پسووڵەیەکی پیشەیی لە کەمتر لە ٣٠ چرکەدا دروست بکە.',
            language: 'زمان',
            editTab: 'زانیاریی پسووڵە',
            previewTab: 'پێشبینین',
            businessHeading: 'زانیاریی دوکان',
            logo: 'لۆگۆی دوکان',
            uploadLogo: 'بارکردنی لۆگۆ',
            removeLogo: 'سڕینەوەی لۆگۆ',
            logoHint: 'PNG، JPG یان WebP · تا ١ مێگابایت',
            businessName: 'ناوی دوکان / کۆمپانیا',
            businessNamePlaceholder: 'ناوی دوکانەکەت',
            phone: 'ژمارەی تەلەفۆنی دوکان',
            address: 'ناونیشان',
            addressPlaceholder: 'شار، گەڕەک، شەقام',
            currency: 'دراوی بنەڕەتی',
            invoiceHeading: 'زانیاریی پسووڵە',
            invoiceNumber: 'ژمارەی پسووڵە',
            date: 'بەروار',
            customerHeading: 'زانیاریی کڕیار',
            customerName: 'ناوی کڕیار',
            customerNamePlaceholder: 'ناوی کڕیار',
            customerPhone: 'ژمارەی مۆبایلی کڕیار',
            customerPhoneHint: 'بۆ ناردنی پوختەی پسووڵە لە WhatsApp.',
            itemsHeading: 'کاڵاکان',
            item: 'کاڵا',
            quantity: 'بڕ',
            unitPrice: 'نرخی یەکە',
            rowTotal: 'کۆی ڕیز',
            itemPlaceholder: 'ناوی کاڵا یان خزمەتگوزاری',
            addItem: 'زیادکردنی کاڵا',
            removeItem: 'سڕینەوەی ئەم کاڵایە',
            financialHeading: 'پوختەی پارە',
            discount: 'داشکاندن',
            discountAmount: 'بڕ',
            discountPercent: 'لە سەدا',
            notes: 'تێبینی / مەرجەکان',
            notesPlaceholder: 'سوپاس بۆ سەردانەکەت',
            subtotal: 'کۆی لاوەکی',
            discountLine: 'داشکاندن',
            total: 'کۆی گشتی',
            previewHeading: 'پێشبینینی پسووڵە',
            invoiceLabel: 'پسووڵە',
            billTo: 'پسووڵە بۆ',
            noItems: 'کاڵاکان لێرە دەردەکەون.',
            downloadPdf: 'داگرتنی PDF',
            printHint: 'PDF و وێنەکە ڕاستەوخۆ دابگرە؛ لە مۆبایل بە WhatsApp هاوبەشی بکە.',
            sendWhatsapp: 'ناردن لە WhatsApp',
            downloadImage: 'پاشەکەوتکردنی وێنە',
            newInvoice: 'پسووڵەی نوێ',
            cta: 'پێویستت بە کۆگا، ژمێریاری و پسووڵەی ئۆتۆماتیکی هەیە؟',
            tryHiload: 'HiLoad تاقی بکەرەوە',
            footer: 'زانیارییەکانت بە شێوەی خۆجێیی لەسەر ئەم ئامێرە دەپارێزرێن.',
            watermark: 'دروستکراوە لەلایەن هایلۆد',
            whatsappMessage: 'سڵاو {customer}، پسووڵەی {invoice} لە {shop}. کۆی گشتی: {total}. تکایە فایلەکە لەگەڵ پەیامەکە بنێرە.',
            attachReminder: 'بۆ ناردنی فایل لە WhatsApp، وێنەکە دابگرە و لە گفتوگۆکەدا هاوپێچی بکە.',
            whatsappShared: 'پسووڵەکە ئامادەیە؛ WhatsApp لە لیستی هاوبەشکردندا هەڵبژێرە.',
            popupBlocked: 'تکایە ڕێگە بە پەنجەرەی نوێ بدە بۆ کردنەوەی WhatsApp و دووبارە هەوڵ بدەوە.',
            invalidAmounts: 'تکایە بڕ و نرخەکان بپشکنە؛ ژمارەی نادروست یان زۆر گەورە هەیە.',
            invoiceNumberLimit: 'ژمارەی پسووڵەی نوێ دروست نەکرا؛ ژمارەکە زۆر گەورەیە.',
            missingPhone: 'تکایە ژمارەی مۆبایلی کڕیار بنووسە.',
            invalidPhone: 'ژمارەی تەلەفۆن بە شێوەیەکی دروست بنووسە.',
            logoInvalid: 'تکایە وێنەی PNG، JPG یان WebP هەڵبژێرە.',
            logoLarge: 'قەبارەی لۆگۆ دەبێت کەمتر لە ١ مێگابایت بێت.',
            storageError: 'زانیارییەکان پاشەکەوت نەکران. بیرگەی وێبگەکەت پڕە یان داخراوە.',
            logoRemoved: 'لۆگۆ سڕایەوە.',
            exportLibraryMissing: 'کۆدی دروستکردنی فایل بارنەکراوە؛ تکایە دوای چاککردنی بڵاوکردنەوە وێبگەکە نوێ بکەرەوە.',
            pdfDownloaded: 'PDF ـەکە ئامادەیە؛ ئەگەر دابەزینی دەستی پێ نەکرد، لێرە کلیک بکە.',
            imageDownloaded: 'وێنەی پسووڵەکە ئامادەیە؛ ئەگەر دابەزینی دەستی پێ نەکرد، لێرە کلیک بکە.',
            downloadFallback: 'بۆ دابەزاندنی فایل لێرە کلیک بکە.',
            exportPreparing: 'فایلی پسووڵە ئامادە دەکرێت...',
            exportFailed: 'دروستکردنی فایل سەرکەوتوو نەبوو؛ دووبارە هەوڵ بدەوە.',
            invoiceReset: 'پسووڵەیەکی نوێ ئامادە کرا.',
            dateLabel: 'بەروار',
            shopLabel: 'ناوی دوکان',
            customerLabel: 'کڕیار',
            businessPhoneLabel: 'تەلەفۆن',
            addressLabel: 'ناونیشان',
            itemName: 'ناوی کاڵا',
            hiLoadAria: 'سەردانی HiLoad بکە'
        },
        ar: {
            documentTitle: 'منشئ الفواتير | MyTools',
            eyebrow: 'منشئ الفواتير',
            subtitle: 'أنشئ فاتورة احترافية في أقل من ٣٠ ثانية.',
            language: 'اللغة',
            editTab: 'بيانات الفاتورة',
            previewTab: 'معاينة',
            businessHeading: 'بيانات المتجر',
            logo: 'شعار المتجر',
            uploadLogo: 'رفع الشعار',
            removeLogo: 'إزالة الشعار',
            logoHint: 'PNG أو JPG أو WebP · حتى ١ ميغابايت',
            businessName: 'اسم المتجر / الشركة',
            businessNamePlaceholder: 'اسم متجرك',
            phone: 'رقم هاتف المتجر',
            address: 'العنوان',
            addressPlaceholder: 'المدينة، الحي، الشارع',
            currency: 'العملة الافتراضية',
            invoiceHeading: 'بيانات الفاتورة',
            invoiceNumber: 'رقم الفاتورة',
            date: 'التاريخ',
            customerHeading: 'بيانات العميل',
            customerName: 'اسم العميل',
            customerNamePlaceholder: 'اسم العميل',
            customerPhone: 'رقم هاتف العميل',
            customerPhoneHint: 'لإرسال ملخص الفاتورة عبر واتساب.',
            itemsHeading: 'الأصناف',
            item: 'الصنف',
            quantity: 'الكمية',
            unitPrice: 'سعر الوحدة',
            rowTotal: 'الإجمالي',
            itemPlaceholder: 'اسم الصنف أو الخدمة',
            addItem: 'إضافة صنف',
            removeItem: 'حذف هذا الصنف',
            financialHeading: 'ملخص المبلغ',
            discount: 'الخصم',
            discountAmount: 'مبلغ',
            discountPercent: 'نسبة مئوية',
            notes: 'ملاحظات / الشروط',
            notesPlaceholder: 'شكراً لزيارتكم',
            subtotal: 'المجموع الفرعي',
            discountLine: 'الخصم',
            total: 'الإجمالي النهائي',
            previewHeading: 'معاينة الفاتورة',
            invoiceLabel: 'فاتورة',
            billTo: 'فاتورة إلى',
            noItems: 'ستظهر الأصناف هنا.',
            downloadPdf: 'تنزيل PDF',
            printHint: 'نزّل الفاتورة كـ PDF أو صورة، وشارك الصورة عبر واتساب من الهاتف.',
            sendWhatsapp: 'إرسال عبر واتساب',
            downloadImage: 'حفظ كصورة',
            newInvoice: 'فاتورة جديدة',
            cta: 'هل تحتاج إلى المخزون والمحاسبة والفواتير الآلية؟',
            tryHiload: 'جرّب HiLoad',
            footer: 'تُحفظ بياناتك محلياً على هذا الجهاز.',
            watermark: 'تم الإنشاء بواسطة هايلود',
            whatsappMessage: 'مرحباً {customer}، فاتورتك رقم {invoice} من {shop}. الإجمالي: {total}. يرجى إرفاق ملف الفاتورة مع الرسالة.',
            attachReminder: 'لإرسالها عبر واتساب، نزّل صورة الفاتورة وأرفقها في المحادثة.',
            whatsappShared: 'الفاتورة جاهزة؛ اختر واتساب من قائمة المشاركة.',
            popupBlocked: 'اسمح بفتح النوافذ المنبثقة لفتح واتساب، ثم حاول مرة أخرى.',
            invalidAmounts: 'تحقق من الكميات والأسعار؛ يوجد رقم غير صالح أو كبير جداً.',
            invoiceNumberLimit: 'تعذر إنشاء رقم فاتورة جديد؛ الرقم كبير جداً.',
            missingPhone: 'أدخل رقم هاتف العميل أولاً.',
            invalidPhone: 'أدخل رقم هاتف صحيحاً.',
            logoInvalid: 'اختر صورة بصيغة PNG أو JPG أو WebP.',
            logoLarge: 'يجب ألا يتجاوز حجم الشعار ١ ميغابايت.',
            storageError: 'تعذر حفظ البيانات. قد تكون مساحة التخزين ممتلئة أو غير متاحة.',
            logoRemoved: 'تمت إزالة الشعار.',
            exportLibraryMissing: 'مكوّن تصدير الملفات غير متاح. تحقق من نشر ملفات الموقع ثم أعد تحميل الصفحة.',
            pdfDownloaded: 'ملف PDF جاهز. إذا لم يبدأ التنزيل، انقر على الرابط أدناه.',
            imageDownloaded: 'صورة الفاتورة جاهزة. إذا لم يبدأ التنزيل، انقر على الرابط أدناه.',
            downloadFallback: 'انقر هنا لتنزيل الملف.',
            exportPreparing: 'جارٍ تجهيز ملف الفاتورة...',
            exportFailed: 'تعذر إنشاء الملف. حاول مرة أخرى.',
            invoiceReset: 'تم تجهيز فاتورة جديدة.',
            dateLabel: 'التاريخ',
            shopLabel: 'المتجر',
            customerLabel: 'العميل',
            businessPhoneLabel: 'الهاتف',
            addressLabel: 'العنوان',
            itemName: 'اسم الصنف',
            hiLoadAria: 'زيارة HiLoad'
        },
        en: {
            documentTitle: 'Invoice Maker | MyTools',
            eyebrow: 'Invoice Maker',
            subtitle: 'Create a professional invoice in under 30 seconds.',
            language: 'Language',
            editTab: 'Invoice details',
            previewTab: 'Preview',
            businessHeading: 'Shop details',
            logo: 'Shop logo',
            uploadLogo: 'Upload logo',
            removeLogo: 'Remove logo',
            logoHint: 'PNG, JPG or WebP · up to 1 MB',
            businessName: 'Shop / business name',
            businessNamePlaceholder: 'Your shop name',
            phone: 'Shop phone number',
            address: 'Address',
            addressPlaceholder: 'City, district, street',
            currency: 'Default currency',
            invoiceHeading: 'Invoice details',
            invoiceNumber: 'Invoice number',
            date: 'Date',
            customerHeading: 'Customer details',
            customerName: 'Customer name',
            customerNamePlaceholder: 'Customer name',
            customerPhone: 'Customer phone number',
            customerPhoneHint: 'Used to send the invoice summary on WhatsApp.',
            itemsHeading: 'Line items',
            item: 'Item',
            quantity: 'Qty',
            unitPrice: 'Unit price',
            rowTotal: 'Row total',
            itemPlaceholder: 'Item or service name',
            addItem: 'Add item',
            removeItem: 'Remove this item',
            financialHeading: 'Financial summary',
            discount: 'Discount',
            discountAmount: 'Amount',
            discountPercent: 'Percent',
            notes: 'Notes / terms',
            notesPlaceholder: 'Thank you for your business',
            subtotal: 'Subtotal',
            discountLine: 'Discount',
            total: 'Grand total',
            previewHeading: 'Invoice preview',
            invoiceLabel: 'Invoice',
            billTo: 'Bill to',
            noItems: 'Your items will appear here.',
            downloadPdf: 'Download PDF',
            printHint: 'Download the invoice as a PDF or image. Share the image through WhatsApp on mobile.',
            sendWhatsapp: 'Send via WhatsApp',
            downloadImage: 'Save image',
            newInvoice: 'New invoice',
            cta: 'Need inventory, accounting, and automated invoices?',
            tryHiload: 'Try HiLoad',
            footer: 'Your data stays stored locally on this device.',
            watermark: 'Created by HiLoad',
            whatsappMessage: 'Hello {customer}, invoice {invoice} from {shop}. Grand total: {total}. Please find the invoice attached.',
            attachReminder: 'To send it on WhatsApp, download the invoice image and attach it in the chat.',
            whatsappShared: 'Invoice ready; choose WhatsApp from the share sheet.',
            popupBlocked: 'Allow pop-ups to open WhatsApp, then try again.',
            invalidAmounts: 'Check the quantities and prices; a value is invalid or too large.',
            invoiceNumberLimit: 'Could not create a new invoice number; the number is too large.',
            missingPhone: 'Enter the customer phone number first.',
            invalidPhone: 'Enter a valid phone number.',
            logoInvalid: 'Choose a PNG, JPG, or WebP image.',
            logoLarge: 'The logo must be smaller than 1 MB.',
            storageError: 'Your details could not be saved. Storage may be full or unavailable.',
            logoRemoved: 'Logo removed.',
            exportLibraryMissing: 'The export component did not load. Check the deployment assets, then refresh the page.',
            pdfDownloaded: 'PDF is ready. If the download did not start, use the link below.',
            imageDownloaded: 'Invoice image is ready. If the download did not start, use the link below.',
            downloadFallback: 'Click here to download the file.',
            exportPreparing: 'Preparing invoice file...',
            exportFailed: 'Could not create the file. Please try again.',
            invoiceReset: 'A new invoice is ready.',
            dateLabel: 'Date',
            shopLabel: 'Shop',
            customerLabel: 'Customer',
            businessPhoneLabel: 'Phone',
            addressLabel: 'Address',
            itemName: 'Item name',
            hiLoadAria: 'Visit HiLoad'
        }
    };

    function roundCurrencyAmount(amount, currency) {
        const precision = currency === 'USD' ? 2 : 0;
        const factor = 10 ** precision;
        const rounded = Math.round((amount + Number.EPSILON) * factor) / factor;
        if (!Number.isFinite(rounded) || !Number.isSafeInteger(Math.round(rounded * factor))) {
            throw new RangeError('Invoice amount exceeds the supported precision.');
        }
        return rounded;
    }

    function calculateInvoice(items, discount = 0, discountType = 'amount', currency = 'IQD') {
        if (!Array.isArray(items)) throw new TypeError('Invoice items must be an array.');
        if (!Number.isFinite(discount) || discount < 0) {
            throw new RangeError('Discount must be a finite, non-negative number.');
        }
        if (discountType !== 'amount' && discountType !== 'percent') {
            throw new RangeError('Discount type must be amount or percent.');
        }
        if (currency !== 'IQD' && currency !== 'USD') {
            throw new RangeError('Currency must be IQD or USD.');
        }

        const rows = items.map(({ name = '', quantity, unitPrice }) => {
            if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(unitPrice) || unitPrice < 0) {
                throw new RangeError('Item quantity and unit price must be finite, non-negative numbers.');
            }
            const total = roundCurrencyAmount(quantity * unitPrice, currency);
            return { name, quantity, unitPrice, total };
        });
        const subtotal = roundCurrencyAmount(rows.reduce((sum, item) => sum + item.total, 0), currency);
        const discountTotal = roundCurrencyAmount(
            Math.min(
                subtotal,
                discountType === 'percent' ? subtotal * (Math.min(discount, 100) / 100) : discount
            ),
            currency
        );
        const total = roundCurrencyAmount(Math.max(0, subtotal - discountTotal), currency);

        return { rows, subtotal, discount: discountTotal, total };
    }

    function normalizeWhatsappPhone(phone) {
        let digits = String(phone).replace(/\D/g, '');
        if (digits.startsWith('00')) digits = digits.slice(2);
        if (digits.startsWith('0')) digits = `964${digits.slice(1)}`;
        else if (digits.startsWith('9640')) digits = `964${digits.slice(4)}`;
        else if (!digits.startsWith('964') && digits.length === 10) digits = `964${digits}`;
        if (digits.length < 10 || digits.length > 15) return null;
        return digits;
    }

    function nextInvoiceNumber(lastAssigned, currentNumber = null) {
        const nextStored = lastAssigned === null ? DEFAULT_INVOICE_NUMBER : lastAssigned + 1;
        const nextCurrent = currentNumber === null ? DEFAULT_INVOICE_NUMBER : currentNumber + 1;
        const next = Math.max(DEFAULT_INVOICE_NUMBER, nextStored, nextCurrent);
        if (!Number.isSafeInteger(next)) throw new RangeError('Invoice number limit reached.');
        return next;
    }

    function formatMoney(amount, currency, language) {
        const locale = { ku: 'ckb-IQ', ar: 'ar-IQ', en: 'en-IQ' }[language] || 'en-IQ';
        try {
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency,
                maximumFractionDigits: currency === 'IQD' ? 0 : 2
            }).format(amount);
        } catch (error) {
            console.error('Unable to format the invoice amount.', error);
            return `${amount.toFixed(currency === 'IQD' ? 0 : 2)} ${currency}`;
        }
    }

    function initialize(document) {
        const $ = (selector) => document.querySelector(selector);
        const $$ = (selector) => [...document.querySelectorAll(selector)];
        const form = $('#invoice-form');
        const itemList = $('#item-list');
        const state = {
            language: 'ku',
            business: { name: '', phone: '', address: '', logo: '', currency: 'IQD' },
            items: [{ name: '', quantity: 1, unitPrice: 0 }],
            invoiceNumber: DEFAULT_INVOICE_NUMBER
        };
        let toastTimer;
        let exportInProgress = false;
        let activeDownloadUrl = null;
        let downloadFallbackTimer;

        function toast(message) {
            const element = $('#toast');
            element.textContent = message;
            element.classList.add('toast-visible');
            clearTimeout(toastTimer);
            toastTimer = root.setTimeout(() => element.classList.remove('toast-visible'), 4200);
        }

        function readBusiness() {
            try {
                const stored = root.localStorage.getItem(STORAGE_KEYS.business);
                if (!stored) return;
                const parsed = JSON.parse(stored);
                state.business = {
                    ...state.business,
                    name: typeof parsed.name === 'string' ? parsed.name : '',
                    phone: typeof parsed.phone === 'string' ? parsed.phone : '',
                    address: typeof parsed.address === 'string' ? parsed.address : '',
                    logo: typeof parsed.logo === 'string' ? parsed.logo : '',
                    currency: parsed.currency === 'USD' ? 'USD' : 'IQD'
                };
            } catch (error) {
                console.error('Unable to load saved shop details.', error);
                toast(translations[state.language].storageError);
            }
        }

        function saveBusiness() {
            state.business = {
                name: $('#business-name').value.trim(),
                phone: $('#business-phone').value.trim(),
                address: $('#business-address').value.trim(),
                logo: state.business.logo,
                currency: $('#currency').value
            };
            try {
                root.localStorage.setItem(STORAGE_KEYS.business, JSON.stringify(state.business));
            } catch (error) {
                console.error('Unable to save shop details.', error);
                toast(translations[state.language].storageError);
            }
        }

        function readStoredInvoiceNumber() {
            try {
                const stored = root.localStorage.getItem(STORAGE_KEYS.invoiceNumber);
                if (stored === null) return null;
                const value = Number(stored);
                return Number.isSafeInteger(value) && value >= DEFAULT_INVOICE_NUMBER ? value : null;
            } catch (error) {
                console.error('Unable to load the saved invoice number.', error);
                return null;
            }
        }

        function saveInvoiceNumber(value) {
            try {
                root.localStorage.setItem(STORAGE_KEYS.invoiceNumber, String(value));
            } catch (error) {
                console.error('Unable to save the invoice number.', error);
                toast(translations[state.language].storageError);
            }
        }

        function invoiceLabel() {
            return `INV-${state.invoiceNumber}`;
        }

        function invoiceDisplayNumber() {
            return $('#invoice-number').value.trim() || invoiceLabel();
        }

        function todayLocal() {
            const today = new Date();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            return `${today.getFullYear()}-${month}-${day}`;
        }

        function locale() {
            return { ku: 'ckb-IQ', ar: 'ar-IQ', en: 'en-IQ' }[state.language];
        }

        function translatePage() {
            const copy = translations[state.language];
            document.documentElement.lang = state.language === 'ku' ? 'ckb' : state.language;
            document.documentElement.dir = state.language === 'en' ? 'ltr' : 'rtl';
            document.body.dir = document.documentElement.dir;
            $('#invoice-form').dir = document.documentElement.dir;
            $('#preview-panel').dir = document.documentElement.dir;
            document.title = copy.documentTitle;
            $$('[data-i18n]').forEach((element) => {
                const value = copy[element.dataset.i18n];
                if (value) element.textContent = value;
            });
            $$('[data-i18n-placeholder]').forEach((element) => {
                const value = copy[element.dataset.i18nPlaceholder];
                if (value) element.placeholder = value;
            });
            $$('[data-i18n-aria]').forEach((element) => {
                const value = copy[element.dataset.i18nAria];
                if (value) element.setAttribute('aria-label', value);
            });
            $$('[data-language]').forEach((button) => {
                const active = button.dataset.language === state.language;
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });
            $('#language-label').textContent = copy.language;
            $('#preview-tab').setAttribute('aria-selected', String(document.body.dataset.mobileView === 'preview'));
            $('#edit-tab').setAttribute('aria-selected', String(document.body.dataset.mobileView !== 'preview'));
            updatePreview();
        }

        function readItems() {
            return $$('.item-editor-row').map((row) => {
                const quantityValue = row.querySelector('[data-field="quantity"]').value;
                const priceValue = row.querySelector('[data-field="unitPrice"]').value;
                return {
                    name: row.querySelector('[data-field="name"]').value.trim(),
                    quantity: quantityValue === '' ? 0 : Number(quantityValue),
                    unitPrice: priceValue === '' ? 0 : Number(priceValue)
                };
            });
        }

        function getCalculation() {
            const discountValue = $('#discount-value').value === '' ? 0 : Number($('#discount-value').value);
            const discountType = $('#discount-type').value;
            const items = readItems().map((item) => item.name
                ? item
                : { ...item, quantity: 0, unitPrice: 0 });
            try {
                return calculateInvoice(items, discountValue, discountType, $('#currency').value);
            } catch (error) {
                if (error instanceof RangeError) return null;
                throw error;
            }
        }

        function addCell(row, value, options = {}) {
            const cell = document.createElement('td');
            cell.textContent = value;
            if (options.numeric) cell.dir = 'ltr';
            if (options.className) cell.className = options.className;
            row.append(cell);
            return cell;
        }

        function formatDate(value) {
            if (!value) return '—';
            const date = new Date(`${value}T00:00:00`);
            if (Number.isNaN(date.getTime())) return value;
            return new Intl.DateTimeFormat(locale(), { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
        }

        function updatePreview() {
            const copy = translations[state.language];
            const calculation = getCalculation();
            const currency = $('#currency').value;
            const visibleRows = calculation ? calculation.rows.filter((row) => row.name) : [];
            const actionsDisabled = !calculation || exportInProgress;
            $('#invoice-error').hidden = Boolean(calculation);
            $('#invoice-error').textContent = calculation ? '' : copy.invalidAmounts;
            $('#download-pdf').disabled = actionsDisabled;
            $('#download-image').disabled = actionsDisabled;
            $('#send-whatsapp').disabled = actionsDisabled;
            $('#preview-shop-name').textContent = state.business.name || copy.shopLabel;
            $('#preview-shop-phone').textContent = state.business.phone;
            $('#preview-shop-address').textContent = state.business.address;
            $('#preview-invoice-number').textContent = invoiceDisplayNumber();
            $('#preview-invoice-number-copy').textContent = invoiceDisplayNumber();
            $('#preview-date').textContent = formatDate($('#invoice-date').value);
            $('#preview-customer-name').textContent = $('#customer-name').value.trim() || copy.customerLabel;
            $('#preview-customer-phone').textContent = $('#customer-phone').value.trim();
            $('#preview-notes').textContent = $('#notes').value.trim();
            $('#preview-logo').hidden = !state.business.logo;
            $('#preview-logo').src = state.business.logo || '';
            $('#preview-logo-placeholder').hidden = Boolean(state.business.logo);
            $('#preview-subtotal').textContent = calculation ? formatMoney(calculation.subtotal, currency, state.language) : '—';
            $('#preview-discount').textContent = calculation ? `−${formatMoney(calculation.discount, currency, state.language)}` : '—';
            $('#preview-total').textContent = calculation ? formatMoney(calculation.total, currency, state.language) : '—';
            $('#form-subtotal').textContent = calculation ? formatMoney(calculation.subtotal, currency, state.language) : '—';
            $('#form-total').textContent = calculation ? formatMoney(calculation.total, currency, state.language) : '—';
            $('#preview-items').replaceChildren();
            visibleRows.forEach((item, index) => {
                const row = document.createElement('tr');
                addCell(row, item.name || '—');
                addCell(row, new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(item.quantity), { numeric: true });
                addCell(row, formatMoney(item.unitPrice, currency, state.language), { numeric: true });
                addCell(row, formatMoney(item.total, currency, state.language), { numeric: true });
                row.dataset.rowIndex = String(index);
                $('#preview-items').append(row);
            });
            $('#preview-empty').textContent = calculation ? copy.noItems : copy.invalidAmounts;
            $('#preview-empty').hidden = visibleRows.length > 0;
            $('#preview-table').hidden = !calculation || visibleRows.length === 0;
            $('#preview-discount-row').hidden = !calculation || calculation.discount === 0;
            renderEditorRows(calculation);
        }

        function renderEditorRows(calculation) {
            const copy = translations[state.language];
            $$('.item-editor-row').forEach((row, index) => {
                const item = calculation && calculation.rows[index];
                row.querySelector('[data-field="name"]').setAttribute('aria-label', `${copy.itemName} ${index + 1}`);
                row.querySelector('[data-field="name"]').placeholder = copy.itemPlaceholder;
                const quantityInput = row.querySelector('[data-field="quantity"]');
                const unitPriceInput = row.querySelector('[data-field="unitPrice"]');
                quantityInput.setAttribute('aria-label', `${copy.quantity} ${index + 1}`);
                unitPriceInput.setAttribute('aria-label', `${copy.unitPrice} ${index + 1}`);
                quantityInput.setAttribute('aria-invalid', String(!quantityInput.validity.valid));
                unitPriceInput.setAttribute('aria-invalid', String(!unitPriceInput.validity.valid));
                row.querySelectorAll('[data-i18n]').forEach((element) => {
                    element.textContent = copy[element.dataset.i18n];
                });
                row.querySelector('.row-total').textContent = item
                    ? formatMoney(item.total, $('#currency').value, state.language)
                    : '—';
                row.querySelector('.remove-item').setAttribute('aria-label', copy.removeItem);
            });
        }

        function makeItemRow(item = { name: '', quantity: 1, unitPrice: 0 }) {
            const row = document.createElement('div');
            row.className = 'item-editor-row';
            row.innerHTML = `
                <label class="item-name-field">
                    <span data-i18n="item">${translations[state.language].item}</span>
                    <input data-field="name" type="text" maxlength="120" autocomplete="off">
                </label>
                <label>
                    <span data-i18n="quantity">${translations[state.language].quantity}</span>
                    <input data-field="quantity" type="number" min="0" step="any" inputmode="decimal">
                </label>
                <label>
                    <span data-i18n="unitPrice">${translations[state.language].unitPrice}</span>
                    <input data-field="unitPrice" type="number" min="0" step="any" inputmode="decimal">
                </label>
                <div class="row-total-wrap">
                    <span data-i18n="rowTotal">${translations[state.language].rowTotal}</span>
                    <output class="row-total"></output>
                </div>
                <button class="remove-item" type="button" aria-label="${translations[state.language].removeItem}">
                    <span aria-hidden="true">×</span>
                </button>`;
            row.querySelector('[data-field="name"]').value = item.name;
            row.querySelector('[data-field="quantity"]').value = item.quantity;
            row.querySelector('[data-field="unitPrice"]').value = item.unitPrice;
            return row;
        }

        function renderEditorRowsFromState() {
            itemList.replaceChildren(...state.items.map((item) => makeItemRow(item)));
            updatePreview();
        }

        function applyBusiness() {
            $('#business-name').value = state.business.name;
            $('#business-phone').value = state.business.phone;
            $('#business-address').value = state.business.address;
            $('#currency').value = state.business.currency;
            $('#editor-logo').hidden = !state.business.logo;
            $('#editor-logo').src = state.business.logo || '';
            $('#logo-placeholder').hidden = Boolean(state.business.logo);
        }

        function currentInvoiceNumber() {
            const match = $('#invoice-number').value.match(/(\d+)$/);
            const value = match ? Number(match[1]) : state.invoiceNumber;
            return Number.isSafeInteger(value) ? value : state.invoiceNumber;
        }

        function allocateInvoiceNumber(currentNumber = null) {
            state.invoiceNumber = nextInvoiceNumber(readStoredInvoiceNumber(), currentNumber);
            saveInvoiceNumber(state.invoiceNumber);
            return state.invoiceNumber;
        }

        function invoiceFilename(extension) {
            const filenameNumber = invoiceDisplayNumber()
                .replace(/[^a-zA-Z0-9_-]+/g, '-')
                .replace(/^-+|-+$/g, '') || String(state.invoiceNumber);
            return `Invoice-${filenameNumber}.${extension}`;
        }

        function createExportPaper() {
            const paper = $('#invoice-paper').cloneNode(true);
            paper.dir = document.documentElement.dir;
            Object.assign(paper.style, {
                width: `${EXPORT_WIDTH}px`,
                minHeight: `${EXPORT_HEIGHT}px`,
                height: 'auto',
                maxWidth: 'none',
                padding: '60px',
                borderRadius: '0',
                boxShadow: 'none'
            });
            paper.querySelectorAll('tr').forEach((row) => {
                row.style.breakInside = 'avoid';
                row.style.pageBreakInside = 'avoid';
            });
            return paper;
        }

        function invoiceExportOptions(filename) {
            return {
                margin: 0,
                filename,
                image: { type: 'jpeg', quality: 0.98 },
                enableLinks: true,
                pagebreak: { mode: ['css', 'legacy'] },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: '#ffffff',
                    windowWidth: EXPORT_WIDTH,
                    windowHeight: Math.max(EXPORT_HEIGHT, document.documentElement.scrollHeight),
                    onclone(clonedDocument) {
                        const paper = clonedDocument.querySelector('#invoice-paper');
                        if (!paper) throw new Error('Could not prepare the invoice for export.');
                        paper.querySelectorAll('tr').forEach((row) => {
                            row.style.breakInside = 'avoid';
                            row.style.pageBreakInside = 'avoid';
                        });
                    }
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };
        }

        async function renderInvoiceCanvas() {
            if (typeof root.html2pdf !== 'function') {
                throw new Error('The invoice export library did not load.');
            }
            if (document.fonts && document.fonts.ready) await document.fonts.ready;
            const worker = root.html2pdf()
                .set(invoiceExportOptions(invoiceFilename('pdf')))
                .from(createExportPaper());
            return worker.toCanvas().get('canvas');
        }

        function canvasToBlob(canvas, type) {
            return new Promise((resolve, reject) => {
                canvas.toBlob((blob) => {
                    if (!blob) {
                        reject(new Error('The invoice image could not be encoded.'));
                        return;
                    }
                    resolve(blob);
                }, type);
            });
        }

        function clearDownloadFallback() {
            root.clearTimeout(downloadFallbackTimer);
            downloadFallbackTimer = null;
            $('#download-fallback').hidden = true;
            $('#download-fallback').removeAttribute('href');
            $('#download-fallback').removeAttribute('download');
            if (activeDownloadUrl) {
                root.URL.revokeObjectURL(activeDownloadUrl);
                activeDownloadUrl = null;
            }
        }

        function downloadBlob(blob, filename) {
            clearDownloadFallback();
            const url = root.URL.createObjectURL(blob);
            activeDownloadUrl = url;
            const fallbackLink = $('#download-fallback');
            fallbackLink.href = url;
            fallbackLink.download = filename;
            fallbackLink.hidden = false;
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.tabIndex = -1;
            link.setAttribute('aria-hidden', 'true');
            Object.assign(link.style, {
                position: 'fixed',
                insetInlineStart: '0',
                top: '0',
                width: '1px',
                height: '1px',
                opacity: '0',
                pointerEvents: 'none',
                zIndex: '-1'
            });
            try {
                document.body.append(link);
                link.click();
            } catch (error) {
                link.remove();
                clearDownloadFallback();
                throw error;
            }
            root.setTimeout(() => link.remove(), 1000);
            downloadFallbackTimer = root.setTimeout(clearDownloadFallback, 5 * 60 * 1000);
        }

        function setExportInProgress(value) {
            exportInProgress = value;
            updatePreview();
        }

        function exportLibraryIsAvailable(copy) {
            if (typeof root.html2pdf === 'function') return true;
            console.error('The invoice export bundle is missing.');
            toast(copy.exportLibraryMissing);
            return false;
        }

        function canShareInvoiceFile() {
            if (
                !root.navigator
                || typeof root.navigator.share !== 'function'
                || typeof root.navigator.canShare !== 'function'
                || typeof root.File !== 'function'
            ) {
                return false;
            }
            try {
                const file = new root.File([''], invoiceFilename('png'), { type: 'image/png' });
                return root.navigator.canShare({ files: [file] });
            } catch (error) {
                console.warn('Unable to check invoice file-sharing support.', error);
                return false;
            }
        }

        async function downloadInvoicePdf() {
            const copy = translations[state.language];
            if (!exportLibraryIsAvailable(copy)) return;
            if (!getCalculation()) {
                toast(copy.invalidAmounts);
                return;
            }
            clearDownloadFallback();
            setExportInProgress(true);
            toast(copy.exportPreparing);
            try {
                if (typeof root.html2pdf !== 'function') {
                    throw new Error('The invoice export library did not load.');
                }
                if (document.fonts && document.fonts.ready) await document.fonts.ready;
                const blob = await root.html2pdf()
                    .set(invoiceExportOptions(invoiceFilename('pdf')))
                    .from(createExportPaper())
                    .outputPdf('blob');
                if (!(blob instanceof root.Blob) || !blob.size) {
                    throw new Error('The invoice PDF was empty.');
                }
                downloadBlob(blob, invoiceFilename('pdf'));
                toast(copy.pdfDownloaded);
            } catch (error) {
                console.error('Unable to generate the invoice PDF.', error);
                toast(copy.exportFailed);
            } finally {
                setExportInProgress(false);
            }
        }

        async function downloadInvoiceImage() {
            const copy = translations[state.language];
            if (!exportLibraryIsAvailable(copy)) return;
            if (!getCalculation()) {
                toast(copy.invalidAmounts);
                return;
            }
            clearDownloadFallback();
            setExportInProgress(true);
            toast(copy.exportPreparing);
            try {
                const canvas = await renderInvoiceCanvas();
                const blob = await canvasToBlob(canvas, 'image/png');
                downloadBlob(blob, invoiceFilename('png'));
                toast(copy.imageDownloaded);
            } catch (error) {
                console.error('Unable to generate the invoice image.', error);
                toast(copy.exportFailed);
            } finally {
                setExportInProgress(false);
            }
        }

        async function sendWhatsapp() {
            const copy = translations[state.language];
            const calculation = getCalculation();
            if (!calculation) {
                toast(copy.invalidAmounts);
                return;
            }
            const rawPhone = $('#customer-phone').value;
            const phone = normalizeWhatsappPhone(rawPhone);
            if (!rawPhone.trim()) {
                toast(copy.missingPhone);
                $('#customer-phone').focus();
                return;
            }
            if (!phone) {
                toast(copy.invalidPhone);
                $('#customer-phone').focus();
                return;
            }

            const message = copy.whatsappMessage
                .replace('{customer}', $('#customer-name').value.trim() || copy.customerLabel)
                .replace('{invoice}', invoiceDisplayNumber())
                .replace('{shop}', state.business.name || copy.shopLabel)
                .replace('{total}', formatMoney(calculation.total, $('#currency').value, state.language));
            const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
            if (canShareInvoiceFile()) {
                setExportInProgress(true);
                toast(copy.exportPreparing);
                try {
                    const canvas = await renderInvoiceCanvas();
                    const image = await canvasToBlob(canvas, 'image/png');
                    const file = new root.File([image], invoiceFilename('png'), { type: 'image/png' });
                    if (root.navigator.canShare({ files: [file] })) {
                        await root.navigator.share({
                            files: [file],
                            title: `Invoice ${invoiceDisplayNumber()}`,
                            text: message
                        });
                        toast(copy.whatsappShared);
                        return;
                    }
                } catch (error) {
                    if (error.name === 'AbortError') return;
                    console.error('Unable to share the invoice image.', error);
                } finally {
                    setExportInProgress(false);
                }
            }
            const whatsappWindow = root.open(whatsappUrl, '_blank');
            if (!whatsappWindow) {
                toast(copy.popupBlocked);
                return;
            }
            whatsappWindow.opener = null;
            toast(copy.attachReminder);
        }

        function resetInvoice() {
            clearDownloadFallback();
            try {
                allocateInvoiceNumber(currentInvoiceNumber());
            } catch (error) {
                if (!(error instanceof RangeError)) throw error;
                console.error('Unable to allocate a unique invoice number.', error);
                toast(translations[state.language].invoiceNumberLimit);
                return;
            }
            $('#invoice-number').value = invoiceLabel();
            $('#invoice-date').value = todayLocal();
            $('#customer-name').value = '';
            $('#customer-phone').value = '';
            $('#discount-value').value = '';
            $('#discount-type').value = 'amount';
            $('#notes').value = '';
            state.items = [{ name: '', quantity: 1, unitPrice: 0 }];
            renderEditorRowsFromState();
            toast(translations[state.language].invoiceReset);
            if (window.matchMedia('(max-width: 760px)').matches) {
                document.body.dataset.mobileView = 'edit';
                translatePage();
            }
        }

        function loadLogo(file) {
            if (!file) return;
            if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
                toast(translations[state.language].logoInvalid);
                return;
            }
            if (file.size > MAX_LOGO_SIZE) {
                toast(translations[state.language].logoLarge);
                return;
            }
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                state.business.logo = String(reader.result);
                saveBusiness();
                $('#editor-logo').src = state.business.logo;
                $('#editor-logo').hidden = false;
                $('#logo-placeholder').hidden = true;
                updatePreview();
            });
            reader.addEventListener('error', (error) => {
                console.error('Unable to read the selected shop logo.', error);
                toast(translations[state.language].logoInvalid);
            });
            reader.readAsDataURL(file);
        }

        readBusiness();
        applyBusiness();
        allocateInvoiceNumber();
        $('#invoice-number').value = invoiceLabel();
        $('#invoice-date').value = todayLocal();
        renderEditorRowsFromState();
        translatePage();

        form.addEventListener('input', (event) => {
            const target = event.target;
            if (target.matches('#business-name, #business-phone, #business-address, #currency')) saveBusiness();
            updatePreview();
        });
        form.addEventListener('change', (event) => {
            if (event.target.matches('#business-name, #business-phone, #business-address, #currency')) saveBusiness();
            updatePreview();
        });
        itemList.addEventListener('input', updatePreview);
        itemList.addEventListener('click', (event) => {
            const removeButton = event.target.closest('.remove-item');
            if (!removeButton) return;
            const rows = $$('.item-editor-row');
            if (rows.length === 1) {
                rows[0].querySelector('[data-field="name"]').value = '';
                rows[0].querySelector('[data-field="quantity"]').value = 1;
                rows[0].querySelector('[data-field="unitPrice"]').value = 0;
            } else {
                removeButton.closest('.item-editor-row').remove();
            }
            updatePreview();
        });
        $('#add-item').addEventListener('click', () => {
            itemList.append(makeItemRow());
            updatePreview();
            itemList.lastElementChild.querySelector('[data-field="name"]').focus();
        });
        $('#logo-file').addEventListener('change', (event) => {
            loadLogo(event.target.files[0]);
            event.target.value = '';
        });
        $('#remove-logo').addEventListener('click', () => {
            state.business.logo = '';
            saveBusiness();
            $('#editor-logo').removeAttribute('src');
            $('#editor-logo').hidden = true;
            $('#logo-placeholder').hidden = false;
            updatePreview();
            toast(translations[state.language].logoRemoved);
        });
        $$('[data-language]').forEach((button) => button.addEventListener('click', () => {
            state.language = button.dataset.language;
            translatePage();
        }));
        $('#edit-tab').addEventListener('click', () => {
            document.body.dataset.mobileView = 'edit';
            translatePage();
        });
        $('#preview-tab').addEventListener('click', () => {
            document.body.dataset.mobileView = 'preview';
            translatePage();
        });
        $('#download-pdf').addEventListener('click', downloadInvoicePdf);
        $('#download-image').addEventListener('click', downloadInvoiceImage);
        $('#send-whatsapp').addEventListener('click', sendWhatsapp);
        $('#new-invoice').addEventListener('click', resetInvoice);
    }

    return Object.freeze({ calculateInvoice, normalizeWhatsappPhone, nextInvoiceNumber, formatMoney, initialize });
});
