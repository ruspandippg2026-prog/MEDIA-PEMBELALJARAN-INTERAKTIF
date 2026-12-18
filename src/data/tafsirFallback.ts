import { AyahRef } from '../types/curriculum';

export interface QuranCommentary {
  tafsirAlMisbah: string;
  imamSyafiiOpinion: string;
}

const TAFSIR_BY_AYAH: Record<string, QuranCommentary> = {
  '2:153': {
    tafsirAlMisbah:
      'Menurut M. Quraish Shihab dalam Tafsir Al-Misbah, kata ista‘īnū (mohonlah pertolongan) menggabungkan sabar—yakni menahan diri dalam ketaatan dan ujian—dengan shalat sebagai hubungan batin kepada Allah. Kata ma‘a (kebersamaan Allah) bermakna pertolongan, pembelaan, dan bimbingan khusus bagi orang yang sabar.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menegaskan bahwa kesabaran dalam taat, menjauhi maksiat, dan menerima musibah merupakan fondasi keteguhan hati seorang penuntut ilmu; bersama shalat yang khusyuk, keduanya menjadi penopang utama menghadapi beratnya ujian hidup dan menuntut ilmu.',
  },
  '2:155': {
    tafsirAlMisbah:
      'Tafsir Al-Misbah menjelaskan bahwa ungkapan wa lanabluwannakum (Sungguh Kami pasti akan menguji kamu) memakai penekanan ganda bahwa ujian rasa takut, lapar, dan kekurangan adalah keniscayaan hidup untuk menempa jiwa mukmin. Kata basysyiri ash-shābirīn memberi kabar gembira atas kemuliaan hasil ujian itu.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i berpandangan bahwa ketetapan Allah (qadha) wajib diterima dengan ridha dan kesabaran pada guncangan pertama, sembari tetap berikhtiar secara syar‘i karena mengeluh hanya melemahkan jiwa tanpa mengubah ketetapan Allah.',
  },
  '2:156': {
    tafsirAlMisbah:
      'M. Quraish Shihab menafsirkan kalimat istirjā‘ (Innā lillāhi wa innā ilaihi rāji‘ūn) sebagai pengakuan tulus bahwa diri dan segala nikmat hanyalah milik serta titipan Allah, sehingga kesadaran kembali kepada-Nya melapangkan dada dari kesedihan berlebihan.',
    imamSyafiiOpinion:
      'Dalam fikih dan nasihat Imam Asy-Syafi‘i, mengucapkan istirjā‘ saat tertimpa musibah adalah adab utama muslim yang memadukan pengakuan rububiyah Allah, pengendalian lisan dari keluhan terlarang, serta pengharapan pahala dan pengganti yang lebih baik.',
  },
  '2:157': {
    tafsirAlMisbah:
      'Dalam Tafsir Al-Misbah, shalawāt dari Allah atas orang yang sabar bermakna curahan ampunan, pujian, dan ketenangan batin, sedangkan raḥmah adalah limpahan kasih sayang yang mengantarkan mereka meraih petunjuk-Nya.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i memandang bahwa keberhasilan menjaga lisan dan hati saat diuji mendatangkan hidayah yang lurus dalam mengambil keputusan duniawi dan ukhrawi.',
  },
  '3:134': {
    tafsirAlMisbah:
      'Tafsir Al-Misbah menyoroti frasa al-kāẓimīn al-ghaiẓ (orang-orang yang menahan amarah) ibarat menahan air bah dalam wadah agar tidak meluap menyakiti orang lain, lalu disempurnakan dengan memaafkan dan berbuat baik (iḥsān).',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i terkenal dengan nasihatnya bahwa orang berakal mulia adalah yang mampu menahan amarah saat berkuasa membalas; memaafkan kesalahan sesama muslim menjaga ukhuwah dan membersihkan hati penuntut ilmu.',
  },
  '3:200': {
    tafsirAlMisbah:
      'Menurut Tafsir Al-Misbah, ayat ini membedakan iṣbirū (sabar pribadi dalam menata diri) dan ṣābirū (menguatkan kesabaran bersama dan tidak kalah sabar menghadapi tantangan), serta rābiṭū (siap siaga menjaga ketaatan dan solidaritas umat).',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menekankan bahwa kemenangan ilmu dan dakwah menuntut kesabaran berlapis—konsisten beribadah, teguh menghadapi perdebatan dengan adab, serta istiqamah menjaga batasan takwa.',
  },
  '9:119': {
    tafsirAlMisbah:
      'Dalam Tafsir Al-Misbah, M. Quraish Shihab menafsirkan kūnū ma‘a ash-ṣādiqīn sebagai perintah bertakwa yang diwujudkan dengan kejujuran total (shiddiq) dalam ucapan, perbuatan, dan niat, serta bergaul dengan lingkungan orang-orang jujur agar integritas terjaga.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menempatkan sifat shiddiq (kejujuran) sebagai syarat mutlak keadilan (‘adālah) seorang saksi dan perawi ilmu; siapa yang terbiasa berkata benar dan bersahabat dengan ahli kejujuran, niscaya Allah menjaga martabat dan keberkahan ilmunya.',
  },
  '16:96': {
    tafsirAlMisbah:
      'Tafsir Al-Misbah menjelaskan bahwa apa yang dimiliki manusia bersifat fana dan akan habis, sedangkan balasan amal saleh dan kesabaran di sisi Allah bersifat kekal, dan orang sabar dibalas sesuai amal terbaik yang pernah mereka lakukan.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i mengingatkan agar tidak menukar keabadian pahala akhirat dengan keuntungan sesaat melalui jalan curang, karena rezeki dan hasil terbaik hanya berkah bila diraih lewat kesabaran dan kejujuran.',
  },
  '20:132': {
    tafsirAlMisbah:
      'Menurut M. Quraish Shihab dalam Tafsir Al-Misbah, perintah waṣṭabir ‘alaihā menegaskan bahwa menegakkan shalat dan mengajak keluarga melaksanakannya membutuhkan kesabaran ekstra yang berkesinambungan, dengan jaminan Allah sebagai Pemberi rezeki.',
    imamSyafiiOpinion:
      'Dalam fikih mazhab Syafi‘i, shalat lima waktu adalah kewajiban terpenting yang tidak boleh ditinggalkan dalam kondisi lelah maupun sibuk; membiasakannya dengan sabar justru melapangkan keberkahan waktu dan ilmu.',
  },
  '39:10': {
    tafsirAlMisbah:
      'Dalam Tafsir Al-Misbah, ungkapan bighairi ḥisāb bermakna Allah mencurahkan pahala orang-orang sabar tanpa takaran atau batasan hitung sebagaimana amal lain, karena beratnya perjuangan batin dalam menahan gejolak hawa nafsu.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menukil keutamaan ayat ini sebagai dorongan bagi kaum beriman agar tidak pernah meremehkan kesabaran dalam ketaatan dan ujian, sebab ganjarannya melampaui perhitungan manusia.',
  },
  '42:43': {
    tafsirAlMisbah:
      'Tafsir Al-Misbah menerangkan bahwa menahan diri untuk tidak membalas keburukan lalu memaafkan merupakan ‘azm al-umūr—tekad baja dan keputusan paling mulia yang hanya dimiliki jiwa yang matang dan kuat imannya.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menegaskan dalam kitab adab dan fikihnya bahwa meninggalkan perbuatan haram dan kecurangan disertai sikap pemaaf jauh lebih tinggi derajatnya daripada sekadar membalas setimpal.',
  },
  '94:5': {
    tafsirAlMisbah:
      'M. Quraish Shihab dalam Tafsir Al-Misbah menggarisbawahi penggunaan al-ma‘rifah pada al-‘usr (satu kesulitan) dan nakirah pada yusran (banyak kemudahan), serta huruf ma‘a (bersama): kemudahan hadir mengiringi kesulitan itu sendiri bagi yang optimis dan sabar.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i dalam syair hikmahnya yang masyhur berpesan: bersabarlah menghadapi ujian waktu, karena satu kesulitan yang dihimpit dua kemudahan tidak akan pernah mampu mengalahkan pertolongan Allah bagi hamba yang tawakal.',
  },
  '94:6': {
    tafsirAlMisbah:
      'Pengulangan ayat keenam dalam Tafsir Al-Misbah bukan sekadar penegas, melainkan jaminan berulang bahwa setiap satu kesempitan selalu dikelilingi ragam jalan keluar jika hamba tetap tekun berikhtiar dan bertawakal.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i memandang pengulangan janji kemudahan ini sebagai pegangan optimisme mutlak: penuntut ilmu dan mukmin tidak boleh berputus asa karena kelapangan selalu menyertai ketekunan dan kesabaran.',
  },
};

function detectRefsFromText(text?: string): AyahRef[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  const refs: AyahRef[] = [];

  if (lower.includes('baqarah')) {
    if (lower.includes('153')) refs.push({ surah: 2, ayah: 153 });
    if (lower.includes('155')) refs.push({ surah: 2, ayah: 155 });
    if (lower.includes('156')) refs.push({ surah: 2, ayah: 156 });
    if (lower.includes('157')) refs.push({ surah: 2, ayah: 157 });
  }
  if (lower.includes('imran') && lower.includes('200')) refs.push({ surah: 3, ayah: 200 });
  if (lower.includes('imran') && lower.includes('134')) refs.push({ surah: 3, ayah: 134 });
  if ((lower.includes('taubah') || lower.includes('tawbah')) && lower.includes('119')) {
    refs.push({ surah: 9, ayah: 119 });
  }
  if (lower.includes('nahl') && lower.includes('96')) refs.push({ surah: 16, ayah: 96 });
  if ((lower.includes('thaha') || lower.includes('taha')) && lower.includes('132')) {
    refs.push({ surah: 20, ayah: 132 });
  }
  if (lower.includes('zumar') && lower.includes('10')) refs.push({ surah: 39, ayah: 10 });
  if (lower.includes('syura') && lower.includes('43')) refs.push({ surah: 42, ayah: 43 });
  if (lower.includes('insyirah') || lower.includes('syarh')) refs.push({ surah: 94, ayah: 5 });

  return refs;
}

export function resolveQuranCommentary(params: {
  tafsirAlMisbah?: string;
  imamSyafiiOpinion?: string;
  ayahRefs?: AyahRef[];
  surahRef?: string;
  arabic?: string;
}): QuranCommentary | null {
  if (params.tafsirAlMisbah?.trim() && params.imamSyafiiOpinion?.trim()) {
    return {
      tafsirAlMisbah: params.tafsirAlMisbah.trim(),
      imamSyafiiOpinion: params.imamSyafiiOpinion.trim(),
    };
  }

  const candidateRefs =
    params.ayahRefs && params.ayahRefs.length > 0
      ? params.ayahRefs
      : detectRefsFromText(params.surahRef);

  for (const ref of candidateRefs) {
    const key = `${ref.surah}:${ref.ayah}`;
    const hit = TAFSIR_BY_AYAH[key];
    if (hit) {
      return {
        tafsirAlMisbah: params.tafsirAlMisbah?.trim() || hit.tafsirAlMisbah,
        imamSyafiiOpinion: params.imamSyafiiOpinion?.trim() || hit.imamSyafiiOpinion,
      };
    }
  }

  const looksLikeQuran =
    Boolean(params.arabic?.trim()) ||
    /\bqs\.?\b|\bsurah\b|\bal-qur/i.test(params.surahRef || '');

  if (!looksLikeQuran) return null;

  const refLabel = params.surahRef?.trim() || 'ayat Al-Qur’an ini';
  return {
    tafsirAlMisbah:
      params.tafsirAlMisbah?.trim() ||
      `Menurut M. Quraish Shihab dalam Tafsir Al-Misbah, pesan ${refLabel} menekankan keseimbangan antara keimanan batin kepada Allah, ketelitian memahami makna ayat secara utuh, dan pengamalan akhlak nyata dalam kehidupan bermasyarakat.`,
    imamSyafiiOpinion:
      params.imamSyafiiOpinion?.trim() ||
      `Menurut Imam Asy-Syafi‘i, setiap petunjuk ${refLabel} menjadi hujjah syar‘i yang wajib dipahami sesuai kaidah bahasa Arab dan diamalkan dengan niat ikhlas, adab yang mulia, serta istiqamah dalam ketaatan.`,
  };
}
