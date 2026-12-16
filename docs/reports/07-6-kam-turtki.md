# 07-6: ortiqcha turtkilar

## Nima qilindi

Har turtki ishchi uchun yangi navbat (yangi so‘rov) demak. Band ishchiga kelgan xabarlar allaqachon bitta turtkiga birlashardi. Lekin ishchi shu navbat ichida `team_read` bilan ularni o‘qib bo‘lsa ham, navbat tugagach turtki baribir yuborilardi: ishchi qayta uyg‘onib, “yangi xabar yo‘q” ko‘rardi.

Endi `team_read` kutayotgan turtkini o‘chiradi (xabar va vazifa yangiliklari). O‘qishdan keyin kelgan narsa uchun turtki oldingidek boradi.

## Tekshirish

Yangi test (`team.test.ts`): o‘qilgan xabarga turtki yo‘q, o‘qishdan keyingisiga bitta.

## O‘lchanmagan

Haqiqiy `claude` bilan sinalmadi, shuning uchun qancha limit tejashi noma’lum. Tejam faqat ishchi band paytida xabar kelib, o‘zi o‘qib ulgurgan holatda bo‘ladi.

## Qoldirilgan

Ishchilarning `to: "all"` xabari hamon hamma hamkasbni uyg‘otadi. Buni o‘zgartirish jamoa xulqini o‘zgartiradi, shuning uchun alohida qaror kerak.
