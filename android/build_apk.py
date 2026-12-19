# -*- coding: utf-8 -*-
"""Build the Scientific Calculator Android APK with the SDK command-line tools.

Requires:
  ../.build/jdk           (JDK 17)
  ../.build/build-tools   (Android SDK build-tools 34.0.0)
  ../.build/platform      (Android 14 / API 34 android.jar)

Run:  python build_apk.py

Note: aapt is not Unicode-clean on Windows, so all aapt arguments are kept
relative (cwd = this directory) to avoid the Chinese path in the workspace.
"""
import glob
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CALC = os.path.dirname(HERE)
BUILD = os.path.join(HERE, 'build')
TOOLS = os.path.join(CALC, '.build')
JDK = os.path.join(TOOLS, 'jdk')
BT = os.path.join(TOOLS, 'build-tools')
PLATFORM = os.path.join(TOOLS, 'platform')
ANDROID_JAR = os.path.join(PLATFORM, 'android.jar')
D8_JAR = os.path.join(BT, 'lib', 'd8.jar')
APKSIGNER_JAR = os.path.join(BT, 'lib', 'apksigner.jar')
DIST = os.path.join(CALC, 'fx999cw', 'dist')
ASSETS = os.path.join(HERE, 'assets')
KEYSTORE = os.path.join(HERE, 'keystore', 'fx999cw.jks')
OUT = os.path.join(CALC, 'ScientificCalculator-1.1.2.apk')

for p in (JDK, BT, PLATFORM, DIST):
    if not os.path.exists(p):
        sys.exit(f'missing prerequisite: {p}')

ENV = dict(os.environ)
ENV['JAVA_HOME'] = JDK
ENV['PATH'] = os.path.join(JDK, 'bin') + os.pathsep + BT + os.pathsep + ENV.get('PATH', '')

JAVA = os.path.join(JDK, 'bin', 'java.exe')
JAVAC = os.path.join(JDK, 'bin', 'javac.exe')
KEYTOOL = os.path.join(JDK, 'bin', 'keytool.exe')
AAPT = os.path.join(BT, 'aapt.exe')
ZIPALIGN = os.path.join(BT, 'zipalign.exe')


def run(args, cwd=HERE, capture=False):
    print('>', ' '.join(args))
    r = subprocess.run(args, cwd=cwd, env=ENV, text=True,
                       encoding='utf-8', errors='replace',
                       stdout=subprocess.PIPE if capture else None,
                       stderr=subprocess.STDOUT if capture else None)
    if capture and r.stdout:
        print(r.stdout.strip())
    if r.returncode != 0:
        raise SystemExit(f'command failed ({r.returncode}): {args[0]}')


def main():
    shutil.rmtree(BUILD, ignore_errors=True)
    os.makedirs(os.path.join(BUILD, 'classes'), exist_ok=True)
    os.makedirs(os.path.join(BUILD, 'dex'), exist_ok=True)
    os.makedirs(os.path.join(HERE, 'res', 'drawable'), exist_ok=True)

    # site assets + launcher icon
    shutil.rmtree(ASSETS, ignore_errors=True)
    shutil.copytree(DIST, ASSETS)
    shutil.copyfile(os.path.join(DIST, 'icons', 'icon-512.png'),
                    os.path.join(HERE, 'res', 'drawable', 'icon.png'))

    # resources + manifest + assets -> unsigned apk (aapt gets relative paths)
    run([AAPT, 'package', '-f', '-M', 'AndroidManifest.xml', '-S', 'res',
         '-A', 'assets', '-I', r'..\.build\platform\android.jar',
         '-F', r'build\app-unsigned.apk'])

    # Java -> class files
    sources = glob.glob(os.path.join(HERE, 'src', '**', '*.java'), recursive=True)
    run([JAVAC, '-encoding', 'UTF-8', '-source', '11', '-target', '11',
         '-classpath', ANDROID_JAR, '-d', os.path.join(BUILD, 'classes')] + sources)

    # class files -> dex (d8 via Java, Unicode-safe)
    classes = glob.glob(os.path.join(BUILD, 'classes', '**', '*.class'), recursive=True)
    run([JAVA, '-cp', D8_JAR, 'com.android.tools.r8.D8', '--lib', ANDROID_JAR,
         '--min-api', '24', '--output', os.path.join(BUILD, 'dex')] + classes)

    dex = os.path.join(BUILD, 'dex', 'classes.dex')
    shutil.copyfile(dex, os.path.join(BUILD, 'classes.dex'))
    run([AAPT, 'add', 'app-unsigned.apk', 'classes.dex'], cwd=BUILD, capture=True)

    # align in the build directory (all arguments ASCII)
    run([ZIPALIGN, '-f', '4', 'app-unsigned.apk', 'app-aligned.apk'], cwd=BUILD)

    # self-signed key (kept in repo so future builds update the same app)
    os.makedirs(os.path.dirname(KEYSTORE), exist_ok=True)
    if not os.path.exists(KEYSTORE):
        run([KEYTOOL, '-genkeypair', '-v', '-keystore', KEYSTORE, '-alias', 'fx999cw',
             '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000',
             '-storepass', 'fx999cw', '-keypass', 'fx999cw',
             '-dname', 'CN=Scientific Calculator, OU=Mobile, O=ScientificCalculator, L=Shantou, ST=Guangdong, C=CN',
             '-noprompt'], capture=True)

    # v1+v2+v3 signature (Java handles the Unicode paths)
    if os.path.exists(OUT):
        os.remove(OUT)
    run([JAVA, '-jar', APKSIGNER_JAR, 'sign', '--ks', KEYSTORE, '--ks-key-alias', 'fx999cw',
         '--ks-pass', 'pass:fx999cw', '--key-pass', 'pass:fx999cw',
         '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true',
         '--v3-signing-enabled', 'true', '--out', OUT, 'app-aligned.apk'], cwd=BUILD)

    print('\n=== verify ===')
    run([JAVA, '-jar', APKSIGNER_JAR, 'verify', '--verbose', '--print-certs', OUT], capture=True)
    run([AAPT, 'dump', 'badging', os.path.basename(OUT)], cwd=CALC, capture=True)
    print('\nAPK:', OUT, os.path.getsize(OUT), 'bytes')


if __name__ == '__main__':
    main()
