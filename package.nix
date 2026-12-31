# SPDX-License-Identifier: AGPL-3.0-or-later
# Sona Detective Agency. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps, nodejs, fetchurl, piper-tts, fluidsynth, soundfont-fluid }:

# Four Piper voices that run on this computer (rhasspy/piper-voices): Kristin (public domain),
# Joe (CC0), Alba (CC BY 4.0) and Northern English Male (CC BY-SA 4.0). Without Piper, eSpeak NG talks. See VOICES.md.
let
  voices = "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US";
  kristin = fetchurl { url = "${voices}/kristin/medium/en_US-kristin-medium.onnx"; hash = "sha256-WEmVf5Kcv3IMJY+EWGktYQP/8vDj07GcgllHS7BqGNQ="; };
  kristinConfig = fetchurl { url = "${voices}/kristin/medium/en_US-kristin-medium.onnx.json"; hash = "sha256-VoFCbUrq0iGV3nBTHu7t20ZJPPr/xXZLLqPbc0KLZRw="; };
  joe = fetchurl { url = "${voices}/joe/medium/en_US-joe-medium.onnx"; hash = "sha256-q/S5mONARcvQDq8FDeLeYg+B3tbri4WiSwIqHCs/CNI="; };
  joeConfig = fetchurl { url = "${voices}/joe/medium/en_US-joe-medium.onnx.json"; hash = "sha256-m5GmUgkP+opJ42Vpr6msyOrSs6IqlQ6ObKEZFPPoXVY="; };
  british = "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB";
  alba = fetchurl { url = "${british}/alba/medium/en_GB-alba-medium.onnx"; hash = "sha256-H52oCbbaHvQZC7XdbM5PSvgDJ0U56c+eBpMIUVC6w9c="; };
  albaConfig = fetchurl { url = "${british}/alba/medium/en_GB-alba-medium.onnx.json"; hash = "sha256-7UsfAVqKrl6ybUve7XtxLGYPVpig3ZVKpt+ci+YLkAs="; };
  northern = fetchurl { url = "${british}/northern_english_male/medium/en_GB-northern_english_male-medium.onnx"; hash = "sha256-QRmdVXdsFCwVHgGM93vqgMpfAbe4NPgc14HfW3Ub8vs="; };
  northernConfig = fetchurl { url = "${british}/northern_english_male/medium/en_GB-northern_english_male-medium.onnx.json"; hash = "sha256-AVnUgWCSOOR+MRFEltAEuG17SdH5WoGt+25f91jZkBM="; };
in stdenv.mkDerivation {
  pname = "sona-detective-agency";
  version = "0.3.0";
  # The Windows and Android build folders are large and not needed here.
  src = lib.cleanSourceWith {
    src = lib.cleanSource ./.;
    filter = path: type: !(type == "directory" && (baseNameOf path == "build" || baseNameOf path == "cache"));
  };
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection python3 fluidsynth ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-detective-agency
    mkdir -p $d/www $d/linux $d/voices $out/bin $out/libexec
    cp www/case1.js www/casemaker.js www/detective.js www/puzzles.js www/sounds.js www/voice.js www/draw.js $d/www/
    cp linux/main.js linux/makesounds.js linux/voice_helper.py $d/linux/
    python3 linux/make_jazz.py ${soundfont-fluid}/share/soundfonts/FluidR3_GM2-2.sf2 $d/linux/jazz.wav
    cp LICENSE VOICES.md $d/
    cat > $out/bin/sona-detective-agency <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-detective-agency
    install -Dm644 data/org.sona.DetectiveAgency.desktop $out/share/applications/org.sona.DetectiveAgency.desktop
    install -Dm644 data/org.sona.DetectiveAgency.svg $out/share/icons/hicolor/scalable/apps/org.sona.DetectiveAgency.svg
    # The voice helper runs with Piper's own Python and libraries
    # (the first three lines of Piper's program set them up).
    v=$out/libexec/sona-detective-agency-voices
    head -n 3 ${piper-tts}/bin/.piper-wrapped > $v
    grep -q site.addsitedir $v || { echo "Piper's program changed: update package.nix"; exit 1; }
    cat linux/voice_helper.py >> $v
    chmod +x $v
    ln -s ${kristin} $d/voices/kristin.onnx; ln -s ${kristinConfig} $d/voices/kristin.onnx.json
    ln -s ${joe} $d/voices/joe.onnx; ln -s ${joeConfig} $d/voices/joe.onnx.json
    ln -s ${alba} $d/voices/alba.onnx; ln -s ${albaConfig} $d/voices/alba.onnx.json
    ln -s ${northern} $d/voices/northern.onnx; ln -s ${northernConfig} $d/voices/northern.onnx.json
    printf 'helper=%s\nkristin=%s\njoe=%s\nalba=%s\nnorthern=%s\n' $v $d/voices/{kristin,joe,alba,northern}.onnx > $d/linux/natural_voices.cfg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';
  doCheck = true;
  nativeCheckInputs = [ nodejs ];
  checkPhase = "bash tests/all.sh";
  # Every voice really speaks.
  doInstallCheck = true;
  installCheckPhase = ''
    $out/libexec/sona-detective-agency-voices --check $out/share/sona-detective-agency/voices/{kristin,joe,alba,northern}.onnx
  '';
  meta = {
    description = "Sona Detective Agency: solve mysteries by logic, for blind and sighted people";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-detective-agency";
    platforms = lib.platforms.linux;
  };
}
