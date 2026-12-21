<picture>
  <source media="(prefers-reduced-motion: no-preference)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/teardown.webp">
  <img width="100%" alt="femmynuppu. An Android phone with its back removed shows three rear cameras at the top, a central battery and a USB-C charging board at the bottom." src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/teardown.png">
</picture>

## About me

I build Android kernels for Xiaomi phones and write desktop tools in Rust.

One small detail in AutoGKI comes from watching a phone reboot. It disappears from `adb devices`, but the cable is still plugged in. If it’s in the bootloader, I can usually find it with `fastboot devices`.

That’s why AutoGKI checks both. I keep the terminal right next to the controls so I can read the last few lines when an install fails.

<details>
<summary><strong>Bahasa Indonesia</strong></summary>

Aku ngoprek kernel Android untuk HP Xiaomi. Di komputer, aku bikin aplikasi desktop pakai Rust.

Kalau habis reboot HP-ku nggak muncul di `adb devices`, biasanya aku cek `fastboot devices` dulu. Kabelnya masih terpasang, tapi bisa jadi HP-nya sudah masuk bootloader.

Makanya, di [AutoGKI Patcher](https://github.com/femmynuppu/autogki-patcher) aku cek keduanya. Terminalnya juga sengaja kutaruh di sebelah tombol instal. Kalau ada yang gagal, aku tinggal baca beberapa baris terakhir di situ.

Buat [build kernel](https://femmynuppu.github.io/android-gki-build/), aku pilih cabang Android, versi Linux dan bulan rilis Google. Nomor versi Linux yang sama kadang muncul di dua bulan berbeda. Laporan tiap build mencatat commit sumbernya, jadi aku bisa mengecek persis apa yang masuk ke ZIP.

</details>

## Android GKI Build

<a href="https://femmynuppu.github.io/android-gki-build/"><img width="100%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/gki-study.svg" alt="Three layers of an ARM64 processor come together. Open Android GKI Build."></a>

Two Google releases can share a Linux version. I keep the Android branch and source month together so I can tell the builds apart, even when the version numbers match.

The catalog covers Linux **5.10, 5.15, 6.1, 6.6 and 6.12**. Each build reports the source revisions, kernel configuration and checksums. I keep separate workflows for the [Xiaomi 13T](https://github.com/femmynuppu/aristotle-kernel-build/blob/main/.github/workflows/build-aristotle.yml) and [Xiaomi 12 Lite](https://github.com/femmynuppu/taoyao-kernel-build/blob/main/.github/workflows/build-taoyao.yml).

[Choose a kernel](https://femmynuppu.github.io/android-gki-build/#targets) · [Build history](https://github.com/femmynuppu/android-gki-build/actions/workflows/build-catalog.yml) · [Source](https://github.com/femmynuppu/android-gki-build) · [Original fork](https://github.com/femmynuppu/GKI_KernelSU_SUSFS)

## AutoGKI Patcher

<a href="https://github.com/femmynuppu/autogki-patcher"><img width="100%" src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/main/assets/patcher-study.svg" alt="AutoGKI Patcher. An exploded view of the phone shows the board under its display."></a>

I use [AutoGKI Patcher](https://github.com/femmynuppu/autogki-patcher) to patch boot images and install APKs. Tauri connects the Vue interface to the Rust code that runs each command.

<details>
<summary>Follow a command through the source</summary>

The [device monitor](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/device.rs) checks ADB and Fastboot. The [Rust process runner](https://github.com/femmynuppu/autogki-patcher/blob/main/src-tauri/src/subprocess.rs) sends each line of output to the [Vue terminal](https://github.com/femmynuppu/autogki-patcher/blob/main/src/components/cards/TerminalCard.vue) as it arrives.

</details>

[Download AutoGKI](https://github.com/femmynuppu/autogki-patcher/releases/tag/autogkipatcher) · [Report an issue](https://github.com/femmynuppu/autogki-patcher/issues)

## GitHub activity

<a href="https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/"><img width="100%" src="https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.svg" alt="My GitHub contributions, anonymous private count and active days over the past year. Open the chart to refresh the numbers."></a>

GitHub sometimes caches this image. The [live chart](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/) checks my public calendar when you open it and every minute while it’s visible.

[View the counts](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.json) · [Saved chart](https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.svg) · [How the chart works](https://github.com/femmynuppu/femmynuppu/blob/main/ACTIVITY.md)

<details>
<summary>Replay the contribution calendar</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake-dark.svg">
  <img width="100%" alt="A copper line traces the days I contributed on GitHub." src="https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/github-snake.svg">
</picture>

</details>

[All projects](https://github.com/femmynuppu?tab=repositories&type=source)
