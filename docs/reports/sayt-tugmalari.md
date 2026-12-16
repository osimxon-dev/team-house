# Sayt: yuklash tugmalari ishlamasdi

Sabab: sahifa versiyani o‘zidagi `latest.json` dan o‘qiydi, lekin `Content-Security-Policy` faqat `api.github.com` ga ulanishga ruxsat berardi, shuning uchun so‘rov bloklanardi va tugmalar havolasiz qolardi. `connect-src 'self'` qilindi.

Tekshirildi (mahalliy server, haqiqiy `latest.json`): uchala tugmada v0.5.1 fayl havolasi bor.
