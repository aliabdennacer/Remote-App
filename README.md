<p align="center">
  <img src="docs/images/banner.png" alt="Jihaz: your remotes, on the phone you already have" width="100%">
</p>

<p align="center">
  <a href="https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk"><img alt="Download the APK" src="https://img.shields.io/badge/download-APK-b80f52?style=for-the-badge&labelColor=231f3d"></a>
  <img alt="Android 7 or newer" src="https://img.shields.io/badge/Android-7.0%2B-231f3d?style=for-the-badge&logo=android&logoColor=ff5c97">
  <img alt="No internet permission" src="https://img.shields.io/badge/internet%20permission-none-231f3d?style=for-the-badge">
  <a href="https://github.com/aliabdennacer/Remote-App/actions/workflows/build.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/aliabdennacer/Remote-App/build.yml?branch=main&style=for-the-badge&labelColor=231f3d"></a>
</p>

<p align="center"><b>English</b> | <a href="#العربية">العربية</a></p>

**Jihaz** (Arabic for *device*) turns an Android phone with an infrared transmitter into a remote for your TV, air conditioner, projector, soundbar, fan and more. It includes about 2,000 remotes from more than 800 brands, and it works offline, with no account.

<p align="center">
  <img src="docs/images/home.png" alt="Devices grouped by room, each with a power button" width="24%">
  <img src="docs/images/find.png" alt="Trying power codes to find the right remote" width="24%">
  <img src="docs/images/tv.png" alt="TV remote with volume, navigation and number keys" width="24%">
  <img src="docs/images/ac.png" alt="Air conditioner control with temperature, mode and fan speed" width="24%">
</p>

## Install

1. On your phone, download [**Jihaz.apk**](https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk).
2. Open the file. Android may ask you to allow installs from your browser, because the app isn't on the Play Store.
3. Open Jihaz, tap **Add device**, and choose the type and brand.
4. Point the top of the phone at the device and try codes until it reacts, then save the remote.

**Your phone needs an infrared transmitter.** Many Xiaomi, Redmi and POCO phones have one. If yours doesn't, Jihaz tells you when you open it.

## What it does

| | |
|---|---|
| **Finds your remote** | Tries codes one at a time, or automatically every 1.5 seconds. If your brand isn't listed, it can try every code for that type of device. |
| **Controls the whole AC** | Sets temperature, mode and fan speed, and swing where the AC supports it. Covers 146 brands, including LG, Samsung, Gree, Midea, Daikin and O General. |
| **Runs scenes** | One tap sends buttons to several devices in order: TV on, soundbar on, AC to 23°. |
| **Sets timers** | Turns a device off, or presses any button, after the time you choose. |
| **Stays within reach** | Puts up to four buttons in a home screen widget. The phone's volume keys control the TV while its remote is open. |
| **Fits your home** | Groups devices by room. You can rename or remove any button. |
| **Takes more remotes** | Imports `.ir` files, and backs up and restores your setup. |
| **Speaks Arabic and English** | Full right-to-left layout, with light and dark themes. |

The strip at the top of the screen draws the real infrared signal each time you press a button.

## Supported devices

TVs, air conditioners, TV boxes, projectors, soundbars and speakers, fans, lights, audio receivers, DVD and Blu-ray players, heaters, air purifiers, humidifiers, robot vacuums, monitors, cameras, HDMI switches, and some toys.

No list covers every device. Some regional AC brands have no published codes, so Jihaz tries common factory codes that may fit them. [Report a device that doesn't react](https://github.com/aliabdennacer/Remote-App/issues/new?template=device.yml) with its model number to help improve the list.

> [!NOTE]
> Fujitsu and O General ACs can occasionally freeze after receiving a code for a different model. Switching the unit's power off and on fixes it.

## Privacy

Jihaz has no internet permission, so it can't send anything from your phone. It has no ads, tracking or account. Your remotes stay on the device unless you export a backup.

## For developers

The screens are plain HTML, CSS and JavaScript in a WebView. A small Java layer sends the signals and handles timers, the widget and files. There are no third-party runtime libraries.

```
app/assets/    screens, signal encoder, remote database, AC tables
app/java/      Android side
tools/         database builders and signal tests
dist/          the signed APK that is published as a release
```

On Ubuntu 24.04:

```bash
sudo apt install default-jdk nodejs aapt zipalign apksigner dalvik-exchange libandroid-23-java
node tools/test_ir.js   # checks every signal in the database
./build.sh              # creates Jihaz.apk
```

`build.sh` signs with a new local key, so uninstall the released app before installing your own build.

`tools/test_ir.js` checks that all 37,735 button signals are well formed and compares sample LG, Samsung and Sony codes with their published values. `tools/verify.py` compares the generated AC signals with recordings of real remotes. Matches include LG, Samsung, Gree, Midea, Daikin, Fujitsu and Mitsubishi.

## Credits

- Remote codes: [Flipper-IRDB](https://github.com/Lucaslhm/Flipper-IRDB) and its contributors (CC0)
- AC signal tables: generated with [IRremoteESP8266](https://github.com/crankyoldgit/IRremoteESP8266)
- Typeface: [Alexandria](https://github.com/Gue3bara/Alexandria) (SIL Open Font License)

Brand names belong to their owners and are used only to identify compatible devices. Jihaz is not affiliated with them.

Designed by [Ali Abdennacer](https://aliabdennacer.github.io), Lead UX/UI Designer in Doha.

---

<div dir="rtl">

## العربية

**جهاز** تطبيق أندرويد يحوّل هاتفك المزوّد بمرسل أشعة تحت الحمراء إلى جهاز تحكم بالتلفاز والمكيف والبروجكتور ومكبر الصوت والمروحة وغيرها. يضم نحو ٢٠٠٠ جهاز تحكم من أكثر من ٨٠٠ ماركة، ويعمل دون إنترنت ودون حساب.

<p align="center">
  <img src="docs/images/ar_home.png" alt="الأجهزة مرتبة حسب الغرف" width="30%">
  <img src="docs/images/ar_ac.png" alt="التحكم بالمكيف" width="30%">
</p>

### التثبيت

1. نزّل [**Jihaz.apk**](https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk) على هاتفك.
2. افتح الملف. قد يطلب منك أندرويد السماح بالتثبيت من المتصفح لأن التطبيق ليس على متجر Play.
3. افتح التطبيق واضغط **إضافة جهاز**، ثم اختر النوع والماركة.
4. وجّه أعلى الهاتف نحو الجهاز وجرّب الرموز حتى يستجيب، ثم احفظه.

يحتاج التطبيق إلى أندرويد ٧ أو أحدث وإلى هاتف فيه مرسل أشعة تحت الحمراء، وهو موجود في كثير من هواتف Xiaomi وRedmi وPOCO.

### المزايا

- **العثور على جهاز التحكم:** تجربة الرموز واحدًا تلو الآخر أو تلقائيًا، حتى لو لم تجد ماركتك.
- **تحكم كامل بالمكيف:** الحرارة والوضع وسرعة المروحة، والتأرجح إن كان المكيف يدعمه.
- **المشاهد:** ضغطة واحدة لتشغيل عدة أجهزة بالترتيب.
- **المؤقتات:** إيقاف أي جهاز بعد المدة التي تختارها.
- **أداة الشاشة الرئيسية:** حتى أربعة أزرار في متناول يدك.
- **العربية والإنجليزية:** مع مظهر فاتح وداكن.

### الخصوصية

لا يملك التطبيق إذن الاتصال بالإنترنت، ولا يحتوي على إعلانات أو تتبّع. تبقى أجهزتك محفوظة على هاتفك ما لم تصدّر نسخة احتياطية.

لم يستجب جهازك؟ [أخبرنا بالماركة والموديل](https://github.com/aliabdennacer/Remote-App/issues/new?template=device.yml).

</div>
