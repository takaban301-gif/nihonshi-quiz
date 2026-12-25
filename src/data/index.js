// --- 既存: 日本史データ ---
import q_jomon      from './questions_jomon.json'
import q_yayoi      from './questions_yayoi.json'
import q_kofun      from './questions_kofun.json'
import q_asuka      from './questions_asuka.json'
import q_nara       from './questions_nara.json'
import q_heian      from './questions_heian.json'
import q_kamakura   from './questions_kamakura.json'
import q_nanbokucho from './questions_nanbokucho.json'
import q_muromachi  from './questions_muromachi.json'
import q_sengoku    from './questions_sengoku.json'
import q_azuchi     from './questions_azuchi.json'
import q_edo_early  from './questions_edo_early.json'
import q_edo_mid    from './questions_edo_mid.json'
import q_bakumatsu  from './questions_bakumatsu.json'
import q_meiji      from './questions_meiji.json'
import q_taisho     from './questions_taisho.json'
import q_showa      from './questions_showa.json'
import q_heisei     from './questions_heisei.json'

// --- 新規: 古文データ ---
import q_tango  from './kobun/questions_tango.json'
import q_bunpo  from './kobun/questions_bunpo.json'
import q_keigo  from './kobun/questions_keigo.json'
import q_dokkai from './kobun/questions_dokkai.json'
import q_kusho  from './kobun/questions_kusho.json'

// --- 新規: 現代文データ ---
import q_kanji_yomi  from './gendaibun/questions_kanji_yomi.json'
import q_kanji_kaki  from './gendaibun/questions_kanji_kaki.json'
import q_kanji_goji  from './gendaibun/questions_kanji_goji.json'
import q_yojijukugo  from './gendaibun/questions_yojijukugo.json'
import q_keyword     from './gendaibun/questions_keyword.json'
import q_bungakushi  from './gendaibun/questions_bungakushi.json'
import q_setsuzoku   from './gendaibun/questions_setsuzoku.json'
import q_hyoron      from './gendaibun/questions_hyoron.json'
import q_shosetsu    from './gendaibun/questions_shosetsu.json'

// --- 新規: 漢文データ ---
import q_kanbun_goi     from './kanbun/questions_goi.json'
import q_kanbun_kuhou   from './kanbun/questions_kuhou.json'
import q_kanbun_kundoku from './kanbun/questions_kundoku.json'
import q_kanbun_kanshi  from './kanbun/questions_kanshi.json'
import q_kanbun_shisou  from './kanbun/questions_shisou.json'
import q_kanbun_kusho   from './kanbun/questions_kusho.json'
import q_kanbun_dokkai  from './kanbun/questions_dokkai.json'

export const ALL_QUESTIONS = {
  jomon: q_jomon, yayoi: q_yayoi, kofun: q_kofun, asuka: q_asuka,
  nara: q_nara, heian: q_heian, kamakura: q_kamakura, nanbokucho: q_nanbokucho,
  muromachi: q_muromachi, sengoku: q_sengoku, azuchi: q_azuchi,
  edo_early: q_edo_early, edo_mid: q_edo_mid, bakumatsu: q_bakumatsu,
  meiji: q_meiji,
  taisho: q_taisho, showa: q_showa, heisei: q_heisei,
}

export const KOBUN_QUESTIONS = {
  tango: q_tango,
  bunpo: q_bunpo,
  keigo: q_keigo,
  dokkai: q_dokkai,
  kusho: q_kusho,
}

export const GENDAIBUN_QUESTIONS = {
  kanji_yomi:  q_kanji_yomi,
  kanji_kaki:  q_kanji_kaki,
  kanji_goji:  q_kanji_goji,
  yojijukugo:  q_yojijukugo,
  keyword:     q_keyword,
  bungakushi:  q_bungakushi,
  setsuzoku:   q_setsuzoku,
  hyoron:      q_hyoron,
  shosetsu:    q_shosetsu,
}

export const KANBUN_QUESTIONS = {
  goi:     q_kanbun_goi,
  kuhou:   q_kanbun_kuhou,
  kundoku: q_kanbun_kundoku,
  kanshi:  q_kanbun_kanshi,
  shisou:  q_kanbun_shisou,
  kusho:   q_kanbun_kusho,
  dokkai:  q_kanbun_dokkai,
}

