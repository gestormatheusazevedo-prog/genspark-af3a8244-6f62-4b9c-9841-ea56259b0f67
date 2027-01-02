"""Elenco e atribuição das 128 falas da HQ (ordem de lines.json)."""
SPK = ("NARR VELHO NARR JOVEM LAG LIA LAG LIA LAG LIA LIA LAG LOCUTOR LIA LAG RIVAL "
       "LIA SFX LIA LAG LIA LAG LIA LAG LIA LAG LAG SFX LAG TEDDY TEDDY TEDDY LAG TEDDY LAG LIA "
       "FUND FUND LAG FUND FUND LAG LAG_T FUND FUND LAG_T FUND LAG_T LAG_T LIA_ECO FUND LAG "
       "FUND FUND MENINA LAG MENINA MENINO MENINA MENINO MENINO FUND "
       "FUND TEDDY TEDDY LAG TEDDY LAG_T LAG TEDDY FUND TEDDY TEDDY LAG_T "
       "FUND LAG_T LAG_T LAG_T LAG_T LAG_T LAG_T LAG_T LAG_T LAG LAG LAG_T TEDDY TEDDY "
       "TEDDY_T SFX FUND LAG TEDDY LAG LAG_T "
       "KID TEDDY_T TEDDY_T KID KID TEDDY_T TEDDY_T TEDDY_T KID KID TEDDY_T KID2 TEDDY_T "
       "TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T TEDDY_T "
       "TEDDY LAG FUND LAG_T FUND LAG_T LAG").split()

# voz edge-tts, velocidade, tom, efeito
VOICE = {
  "NARR":    ("pt-BR-ThalitaMultilingualNeural", "-8%", "-2Hz", "narr"),
  "LAG":     ("pt-BR-AntonioNeural", "-4%", "-8Hz", "dry"),
  "LAG_T":   ("pt-BR-AntonioNeural", "-10%", "-10Hz", "thought"),
  "LIA":     ("pt-BR-FranciscaNeural", "+4%", "+0Hz", "dry"),
  "LIA_ECO": ("pt-BR-FranciscaNeural", "-6%", "+0Hz", "memory"),
  "FUND":    ("en-US-AndrewMultilingualNeural", "+0%", "-4Hz", "dry"),
  "TEDDY":   ("en-US-BrianMultilingualNeural", "-10%", "-16Hz", "villain"),
  "TEDDY_T": ("en-US-BrianMultilingualNeural", "-14%", "-14Hz", "thought"),
  "VELHO":   ("pt-PT-DuarteNeural", "-10%", "-12Hz", "dry"),
  "JOVEM":   ("de-DE-FlorianMultilingualNeural", "+4%", "+0Hz", "dry"),
  "LOCUTOR": ("de-DE-FlorianMultilingualNeural", "+10%", "-4Hz", "announcer"),
  "RIVAL":   ("pt-PT-DuarteNeural", "+4%", "+4Hz", "dry"),
  "MENINA":  ("en-US-AvaMultilingualNeural", "+6%", "+4Hz", "dry"),
  "MENINO":  ("en-US-EmmaMultilingualNeural", "+4%", "-14Hz", "dry"),
  "KID":     ("pt-BR-ThalitaMultilingualNeural", "+6%", "+30Hz", "dry"),
  "KID2":    ("en-US-EmmaMultilingualNeural", "+6%", "+20Hz", "dry"),
}
assert len(SPK) == 128, len(SPK)
