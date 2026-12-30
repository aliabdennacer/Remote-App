<p align="center">
  <img src="docs/images/banner.png" alt="Jihaz: your remotes, on the phone you already have" width="100%">
</p>

<p align="center">
  <a href="https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk"><img alt="Download the APK" src="https://img.shields.io/badge/download-APK-b80f52?style=for-the-badge&labelColor=231f3d"></a>
  <img alt="Android 7 or newer" src="https://img.shields.io/badge/Android-7.0%2B-231f3d?style=for-the-badge&logo=android&logoColor=ff5c97">
  <img alt="No account, no ads" src="https://img.shields.io/badge/account%20%26%20ads-none-231f3d?style=for-the-badge">
  <a href="https://github.com/aliabdennacer/Remote-App/actions/workflows/build.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/aliabdennacer/Remote-App/build.yml?branch=main&style=for-the-badge&labelColor=231f3d"></a>
</p>

<p align="center"><b>English</b> | <a href="#العربية">العربية</a></p>

**Jihaz** (Arabic for *device*) turns an Android phone with an infrared transmitter into a remote for your TV, air conditioner, projector, soundbar, fan and more. It includes about 2,000 remotes from more than 800 brands, and it can also control smart TVs over Wi-Fi. There's no account and nothing to subscribe to.

<p align="center">
  <img src="docs/images/home.png" alt="Devices grouped by room, each with a power button" width="24%">
  <img src="docs/images/find.png" alt="Trying power codes to find the right remote" width="24%">
  <img src="docs/images/tv.png" alt="TV remote with volume, navigation and number keys" width="24%">
  <img src="docs/images/ac.png" alt="Air conditioner control with temperature, mode and fan speed" width="24%">
</p>

<p align="center">
  <img src="docs/images/wifi.png" alt="Google TV controlled over Wi-Fi" width="24%">
  <img src="docs/images/voice.png" alt="Voice commands with example sentences" width="24%">
  <img src="docs/images/sched.png" alt="Weekly schedules for the AC and TV" width="24%">
  <img src="docs/images/share.png" alt="Sharing a remote as a QR code" width="24%">
</p>

## Install

1. On your phone, download [**Jihaz.apk**](https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk).
2. Open the file. Android may ask you to allow installs from your browser, because the app isn't on the Play Store.
3. Open Jihaz, tap **Add device**, and choose the type and brand.
4. Point the top of the phone at the device and try codes until it reacts, then save the remote.

**Most devices need a phone with an infrared transmitter.** Many Xiaomi, Redmi and POCO phones have one. Without it, Jihaz can still control smart TVs over Wi-Fi.

## What it does

| | |
|---|---|
| **Finds your remote** | Tries codes one at a time, or automatically every 1.5 seconds. If your brand isn't listed, it can try every code for that type of device. |
| **Controls the whole AC** | Sets temperature, mode and fan speed, and swing where the AC supports it. Covers 146 brands, including LG, Samsung, Gree, Midea, Daikin and O General. |
| **Controls smart TVs over Wi-Fi** | Finds Google TV, Android TV, Samsung (2016 or newer), LG webOS and Roku on your network. |
| **Listens in Arabic and English** | "Set the AC to 23", «شغّل المكيف», "Volume up", "Turn off everything". It understands room and brand names too. |
| **Follows a weekly schedule** | AC on at 6:00 from Sunday to Thursday, off at 8:30 every day. |
| **Locks for children** | Blocks the screen and volume keys. Unlocking means reading three numbers. |
| **Shares by QR code** | Sends a remote to another phone without an account or internet. |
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

**Before you rely on schedules:** the phone has to be on and, for infrared, pointing at the device. On Xiaomi phones, turn on Autostart for Jihaz and set its battery saver to No restrictions.

> [!NOTE]
> Fujitsu and O General ACs can occasionally freeze after receiving a code for a different model. Switching the unit's power off and on fixes it.

## Privacy

Jihaz has no server, account, ads or tracking. Your remotes stay on your phone unless you share them or back them up.

| Permission | Used for |
|---|---|
| Internet | Reaching TVs on your own Wi-Fi |
| Camera | Scanning a shared remote. Android asks the first time. |
| Exact alarms, run at startup | Timers and weekly schedules |

Voice commands use your phone's speech app, usually Google's, which may process the audio online under its own privacy policy. Jihaz only receives the text. Pairing keys for TVs are left out of phone backups and shared codes.

## For developers

The screens are plain HTML, CSS and JavaScript in a WebView. A small Java layer sends the signals and handles timers, the widget and files. It talks to TVs directly, without a vendor SDK.

```
app/assets/    screens, signal encoder, remote database, AC tables
app/java/      Android side
tools/         database builders and signal tests
dist/          the signed APK that is published as a release
```

On Ubuntu 24.04:

```bash
sudo apt install default-jdk nodejs aapt zipalign apksigner dalvik-exchange libandroid-23-java
node tools/test_ir.js      # checks every signal in the database
node tools/test_voice.js   # checks Arabic and English voice commands
tools/tvtest/run.sh        # pairs with simulated TVs (setup notes in the file)
./build.sh                 # creates Jihaz.apk
```

`build.sh` signs with a new local key, so uninstall the released app before installing your own build.

`tools/test_ir.js` checks that all 37,735 button signals are well formed and compares sample LG, Samsung and Sony codes with their published values. `tools/verify.py` compares the generated AC signals with recordings of real remotes. Matches include LG, Samsung, Gree, Midea, Daikin, Fujitsu and Mitsubishi.

## Credits

- Remote codes: [Flipper-IRDB](https://github.com/Lucaslhm/Flipper-IRDB) and its contributors (CC0)
- AC signal tables: generated with [IRremoteESP8266](https://github.com/crankyoldgit/IRremoteESP8266)
- QR codes: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) and [ZXing](https://github.com/zxing/zxing) (Apache 2.0)
- Google TV protocol reference: [androidtvremote2](https://github.com/tronikos/androidtvremote2) (Apache 2.0)
- Typeface: [Alexandria](https://github.com/Gue3bara/Alexandria) (SIL Open Font License)

Brand names belong to their owners and are used only to identify compatible devices. Jihaz is not affiliated with them.

Designed by [Ali Abdennacer](https://aliabdennacer.github.io), Lead UX/UI Designer in Doha.

---

<div dir="rtl">

## العربية

**جهاز** تطبيق أندرويد يحوّل هاتفك المزوّد بمرسل أشعة تحت الحمراء إلى جهاز تحكم بالتلفاز والمكيف والبروجكتور ومكبر الصوت والمروحة وغيرها. يضم نحو ٢٠٠٠ جهاز تحكم من أكثر من ٨٠٠ ماركة، ويتحكم أيضًا بأجهزة التلفاز الذكية عبر Wi-Fi، دون حساب أو اشتراك.

<p align="center">
  <img src="docs/images/ar_home.png" alt="الأجهزة مرتبة حسب الغرف" width="30%">
  <img src="docs/images/ar_ac.png" alt="التحكم بالمكيف" width="30%">
</p>

### التثبيت

1. نزّل [**Jihaz.apk**](https://github.com/aliabdennacer/Remote-App/releases/latest/download/Jihaz.apk) على هاتفك.
2. افتح الملف. قد يطلب منك أندرويد السماح بالتثبيت من المتصفح لأن التطبيق ليس على متجر Play.
3. افتح التطبيق واضغط **إضافة جهاز**، ثم اختر النوع والماركة.
4. وجّه أعلى الهاتف نحو الجهاز وجرّب الرموز حتى يستجيب، ثم احفظه.

يحتاج التطبيق إلى أندرويد ٧ أو أحدث. وتحتاج معظم الأجهزة إلى هاتف فيه مرسل أشعة تحت الحمراء، وهو موجود في كثير من هواتف Xiaomi وRedmi وPOCO. أما أجهزة التلفاز الذكية فيكفيها Wi-Fi.

### المزايا

- **العثور على جهاز التحكم:** تجربة الرموز واحدًا تلو الآخر أو تلقائيًا، حتى لو لم تجد ماركتك.
- **تحكم كامل بالمكيف:** الحرارة والوضع وسرعة المروحة، والتأرجح إن كان المكيف يدعمه.
- **التلفاز الذكي عبر Wi-Fi:** يدعم Google TV وAndroid TV وSamsung وLG وRoku.
- **الأوامر الصوتية:** «شغّل المكيف» أو «المكيف على ٢٣» أو «ارفع الصوت»، بالعربية والإنجليزية.
- **الجدول الأسبوعي:** مثل تشغيل المكيف الساعة ٦ صباحًا من الأحد إلى الخميس.
- **قفل الأطفال:** يقفل الشاشة وأزرار الصوت.
- **المشاركة برمز QR:** انقل جهاز تحكم إلى هاتف آخر دون إنترنت.
- **المشاهد:** ضغطة واحدة لتشغيل عدة أجهزة بالترتيب.
- **المؤقتات:** إيقاف أي جهاز بعد المدة التي تختارها.
- **أداة الشاشة الرئيسية:** حتى أربعة أزرار في متناول يدك.
- **العربية والإنجليزية:** مع مظهر فاتح وداكن.

### الخصوصية

لا يحتوي التطبيق على إعلانات أو تتبّع أو حساب، ولا يتصل بأي خادم. يُستخدم إذن الإنترنت للوصول إلى التلفاز على شبكتك فقط، والكاميرا لمسح جهاز مُشارَك. تعتمد الأوامر الصوتية على تطبيق الصوت في هاتفك، وهو غالبًا من Google وقد يعالج الصوت عبر الإنترنت.

لم يستجب جهازك؟ [أخبرنا بالماركة والموديل](https://github.com/aliabdennacer/Remote-App/issues/new?template=device.yml).

</div>
