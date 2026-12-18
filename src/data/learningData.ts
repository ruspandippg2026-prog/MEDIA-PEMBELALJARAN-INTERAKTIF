import type {
  SectionId,
  QuizQuestion,
  ReflectionNote,
  SortGameItem,
  LearningCurriculum,
} from '../types/curriculum';

export type {
  SectionId,
  QuizQuestion,
  ReflectionNote,
  SortGameItem,
  LearningCurriculum,
};

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_guru_siswa_pai_1796770043682.jpg',
  userHeroRef: 'https://i.ibb.co.com/hFJHmgp2/Desain-tanpa-judul-9.png',
  tigaSabar: '/src/assets/images/ilustrasi_tiga_sabar_1796770045155.jpg',
  mindfulness: '/src/assets/images/ilustrasi_mindfulness_doa_1796770044207.jpg',
  trophy: '/src/assets/images/ilustrasi_sertifikat_piala_1796770045297.jpg',
};

export const TUJUAN_PEMBELAJARAN = [
  {
    number: '01',
    title: 'Pengertian, Dalil & Hakikat Sabar',
    desc: 'Menjelaskan pengertian sabar secara bahasa dan istilah, dalil Al-Qur\'an serta hadis, dan hakikat sabar sebagai kekuatan jiwa dalam Islam.',
    icon: 'fa-book-quran',
    accent: 'emerald',
  },
  {
    number: '02',
    title: 'Identifikasi Macam-Macam Sabar',
    desc: 'Mengidentifikasi tiga pilar utama sabar: sabar dalam ketaatan kepada Allah, sabar menjauhi maksiat, dan sabar menghadapi musibah.',
    icon: 'fa-layer-group',
    accent: 'sky',
  },
  {
    number: '03',
    title: 'Hikmah & Keutamaan Sabar',
    desc: 'Menganalisis hikmah, pahala tanpa batas, ketenangan batin, serta kedudukan mulia orang-orang yang sabar berdasarkan Al-Qur\'an dan hadis.',
    icon: 'fa-sun',
    accent: 'amber',
  },
  {
    number: '04',
    title: 'Penerapan Menghadapi Ujian & Kegagalan',
    desc: 'Menjelaskan langkah nyata menerapkan sikap sabar ketika menghadapi ujian sekolah, cobaan hidup, kesulitan ekonomi, maupun kegagalan.',
    icon: 'fa-compass',
    accent: 'rose',
  },
  {
    number: '05',
    title: 'Perilaku Sabar, Ikhlas, Tawakal & Optimis',
    desc: 'Menunjukkan perilaku sabar yang berpadu dengan keikhlasan, tawakal, optimisme, dan semangat pantang menyerah dalam keseharian pelajar.',
    icon: 'fa-hands-holding-heart',
    accent: 'emerald',
  },
];

export const PERTANYAAN_PEMANTIK = [
  {
    id: 1,
    tag: 'Refleksi Kelas XII · Tekanan & Harapan',
    frontTitle: 'Saat Hasil Tidak Sesuai Harapan',
    frontQuestion:
      'Bayangkan kamu sudah belajar siang-malam untuk ujian atau seleksi masuk perguruan tinggi, lalu hasilnya belum sesuai target. Apakah emosi pertama yang muncul tanda bahwa kita tidak sabar?',
    backTitle: 'Hakikat Sabar: Bukan Tanpa Rasa Sedih',
    backAnswer:
      'Islam sangat manusiawi! Menangis atau merasa sedih saat gagal adalah wajar. Sabar bukan berarti membatu tanpa perasaan, melainkan kemampuan menahan lisan dari keluh kesah yang merusak, menjaga hati agar tetap berbaik sangka kepada Allah, dan bangkit memperbaiki ikhtiar pada langkah berikutnya.',
    dalil: 'QS. Al-Baqarah: 153 — "Allah bersama orang-orang yang sabar."',
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    tafsirAlMisbah:
      'Menurut M. Quraish Shihab dalam Tafsir Al-Misbah, kata ista‘īnū (mohonlah pertolongan) menggabungkan sabar—yakni menahan diri dalam ketaatan dan ujian—dengan shalat sebagai hubungan batin kepada Allah. Kata ma‘a (kebersamaan Allah) bermakna pertolongan, pembelaan, dan bimbingan khusus bagi orang yang sabar.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menegaskan bahwa kesabaran dalam taat, menjauhi maksiat, dan menerima musibah merupakan fondasi keteguhan hati seorang penuntut ilmu; bersama shalat yang khusyuk, keduanya menjadi penopang utama menghadapi beratnya ujian hidup.',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/002153.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/160.mp3',
      },
    ],
  },
  {
    id: 2,
    tag: 'Fenomena Nyata · Godaan Jalan Pintas',
    frontTitle: 'Ujian Kejujuran di Ruang Kelas',
    frontQuestion:
      'Saat ujian berlangsung, teman sebangkumu menawarkan contekan yang menjamin nilai tinggi. Mengapa menolak jalan pintas yang mudah justru termasuk bentuk kesabaran tingkat tinggi?',
    backTitle: 'Sabar Menahan Diri dari Maksiat',
    backAnswer:
      'Banyak orang mengira sabar hanya berlaku saat tertimpa musibah. Padahal, menahan hawa nafsu dari kecurangan, ghibah di media sosial, atau kemalasan ibadah justru merupakan pilar sabar yang menjaga martabat dan keberkahan ilmu seorang pelajar muslim.',
    dalil: 'QS. Asy-Syura: 43 — "Sungguh, siapa yang bersabar dan memaafkan, itulah urusan yang utama."',
    arabic: 'وَلَمَنْ صَبَرَ وَغَفَرَ إِنَّ ذَٰلِكَ لَمِنْ عَزْمِ الْأُمُورِ',
    tafsirAlMisbah:
      'Tafsir Al-Misbah menerangkan bahwa menahan diri untuk tidak membalas keburukan atau berbuat curang lalu memilih memaafkan merupakan ‘azm al-umūr—tekad baja dan keputusan paling mulia yang hanya dimiliki jiwa yang matang imannya.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menegaskan dalam kitab adab dan fikihnya bahwa meninggalkan perbuatan haram serta kecurangan disertai lapang dada untuk memaafkan jauh lebih tinggi derajatnya daripada membalas setimpal.',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/042043.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/4315.mp3',
      },
    ],
  },
];

export const MATERI_TABS = [
  {
    id: 'pengertian',
    label: 'Pengertian & Dalil',
    icon: 'fa-book-open',
    title: 'Pengertian, Hakikat & Dalil Sabar dalam Islam',
    summary:
      'Secara bahasa, sabar (al-shabr) berarti menahan, mencegah, atau tabah. Secara istilah syariat, sabar adalah menahan jiwa dari kegelisahan, menjaga lisan dari keluh kesah, dan mengendalikan anggota badan dari perbuatan yang melanggar syariat Allah Swt.',
    points: [
      {
        heading: 'Hakikat Sabar Bukan Kepasrahan Lemah',
        text: 'Sabar adalah energi aktif untuk bertahan di atas kebenaran, mengelola emosi dengan tenang, dan terus berikhtiar meski situasi terasa berat.',
      },
      {
        heading: 'Kesabaran pada Pukulan Pertama',
        text: 'Rasulullah saw. bersabda (HR. Bukhari & Muslim): "Sesungguhnya kesabaran itu berada pada benturan/guncangan pertama." Artinya, kualitas sabar terlihat pada bagaimana kita merespons di detik-detik awal ujian datang.',
      },
      {
        heading: 'Sabar dalam Kehidupan Sosial & Dakwah',
        text: 'Dalam menyampaikan kebaikan, berkhutbah, atau mengajak teman menuju hal positif, sikap santun, ikhlas, dan sabar adalah kunci agar pesan diterima tanpa amarah.',
      },
    ],
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    surahRef: 'QS. Al-Baqarah: 153',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/002153.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/160.mp3',
      },
    ],
    translation:
      '"Wahai orang-orang yang beriman! Mohonlah pertolongan (kepada Allah) dengan sabar dan shalat. Sungguh, Allah beserta orang-orang yang sabar." (QS. Al-Baqarah: 153)',
    tafsirAlMisbah:
      'M. Quraish Shihab dalam Tafsir Al-Misbah menjelaskan bahwa sabar adalah perisai batin dalam menghadapi tantangan, sedangkan shalat adalah tali penghubung spiritual kepada Allah. Kebersamaan Allah (ma‘iyyatullah) berarti pertolongan, perlindungan, dan ketenangan jiwa bagi hamba yang bersabar.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i memandang sabar dan shalat sebagai dua pilar keteguhan mukmin: shalat menguatkan iman di hadapan Allah, sedangkan sabar menjaga lisan, hati, dan amal agar tetap lurus di atas kebenaran saat menghadapi cobaan.',
  },
  {
    id: 'macam',
    label: '3 Macam Sabar',
    icon: 'fa-cubes',
    title: 'Tiga Pilar Utama Macam-Macam Sabar',
    summary:
      'Para ulama seperti Imam Al-Ghazali dan Ibnul Qayyim membagi kesabaran menjadi tiga ruang lingkup utama yang saling melengkapi dalam kehidupan seorang mukmin.',
    pillars: [
      {
        name: '1. Sabar dalam Ketaatan',
        arabicTerm: "Shabr 'ala Ta'atillah",
        arabicScript: 'الصَّبْرُ عَلَى الطَّاعَةِ',
        color: 'emerald',
        desc: 'Konsisten dan tekun menjalankan perintah Allah meski terasa berat atau melelahkan.',
        examples: [
          'Bangun Subuh tepat waktu di tengah lelahnya tugas kelas XII',
          'Tetap menjaga shalat lima waktu saat sibuk persiapan ujian',
          'Tekun belajar dan berbakti kepada orang tua setiap hari',
        ],
      },
      {
        name: '2. Sabar Menjauhi Maksiat',
        arabicTerm: "Shabr 'an al-Ma'ashi",
        arabicScript: 'الصَّبْرُ عَنِ الْمَعْصِيَةِ',
        color: 'sky',
        desc: 'Menahan hawa nafsu dari segala larangan Allah dan godaan jalan pintas yang merugikan.',
        examples: [
          'Menolak menyontek atau plagiat saat ujian meskipun ada peluang',
          'Menjaga lisan dan jari dari komentar negatif atau ghibah di media sosial',
          'Menghindari pergaulan bebas dan tontonan yang merusak akhlak',
        ],
      },
      {
        name: '3. Sabar Menghadapi Musibah',
        arabicTerm: "Shabr 'ala al-Bala'",
        arabicScript: 'الصَّبْرُ عَلَى الْبَلَاءِ',
        color: 'amber',
        desc: 'Menerima ketetapan Allah dengan lapang dada tanpa berputus asa saat diuji kesulitan.',
        examples: [
          'Mengucapkan istirja\' (Inna lillahi...) saat gagal meraih target nilai',
          'Tabah mendampingi keluarga saat sakit atau kesulitan ekonomi',
          'Tidak menyalahkan takdir, melainkan mengevaluasi diri dan bangkit',
        ],
      },
    ],
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ',
    surahRef: 'QS. Ali Imran: 200',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/003200.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/493.mp3',
      },
    ],
    translation:
      '"Wahai orang-orang yang beriman! Bersabarlah kamu dan kuatkanlah kesabaranmu dan tetaplah bersiap-siaga dan bertakwalah kepada Allah agar kamu beruntung." (QS. Ali Imran: 200)',
    tafsirAlMisbah:
      'Menurut Tafsir Al-Misbah, ayat ini membedakan tiga tingkatan: iṣbirū (kesabaran pribadi menata diri), ṣābirū (menguatkan daya tahan sabar melebihi tantangan dan pihak lawan), serta rābiṭū (kesiapsiagaan menjaga solidaritas dan ketaatan bersama).',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menekankan bahwa keberhasilan menjaga ilmu, ibadah, dan ukhuwah menuntut kesabaran berlapis—konsisten beribadah, teguh berakhlak saat berbeda pendapat, serta istiqamah menjaga batasan takwa.',
  },
  {
    id: 'hikmah',
    label: 'Hikmah & Keutamaan',
    icon: 'fa-gem',
    title: 'Hikmah & Keutamaan Sabar Berdasarkan Al-Qur\'an & Hadis',
    summary:
      'Mengapa Allah berkali-kali memuji orang yang sabar dalam Al-Qur\'an? Karena sabar melahirkan kedewasaan mental, kebersamaan Allah, dan balasan pahala yang melampaui hitungan manusia.',
    hikmahList: [
      {
        title: 'Pahala Tanpa Batas (Bighairi Hisab)',
        ref: 'QS. Az-Zumar: 10',
        detail:
          'Berbeda dengan amal lain yang dilipatgandakan 10 hingga 700 kali, pahala orang yang sabar disempurnakan Allah tanpa batas hitungan.',
      },
      {
        title: 'Mendapat Kebersamaan & Pertolongan Allah (Ma\'iyyatullah)',
        ref: 'QS. Al-Baqarah: 153',
        detail:
          'Orang yang sabar tidak pernah berjuang sendirian; Allah menyertai dengan ketenangan hati dan jalan keluar yang tidak terduga.',
      },
      {
        title: 'Keajaiban Urusan Orang Beriman',
        ref: 'HR. Muslim No. 2999',
        detail:
          'Rasulullah saw. kagum pada urusan seorang mukmin: bila mendapat nikmat ia bersyukur (baik baginya), bila ditimpa musibah ia bersabar (itu pun baik baginya).',
      },
      {
        title: 'Menguatkan Kecerdasan Emosional & Ketangguhan Mental',
        ref: 'Manfaat Psikologis',
        detail:
          'Pelajar yang terlatih sabar mampu berpikir jernih di bawah tekanan, tidak gegabah mengambil keputusan, dan lebih siap menghadapi dunia kuliah maupun kerja.',
      },
    ],
    arabic:
      'قُلْ يَا عِبَادِ الَّذِينَ آمَنُوا اتَّقُوا رَبَّكُمْ ۚ لِلَّذِينَ أَحْسَنُوا فِي هَٰذِهِ الدُّنْيَا حَسَنَةٌ ۗ وَأَرْضُ اللَّهِ وَاسِعَةٌ ۗ إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُمْ بِغَيْرِ حِسَابٍ',
    surahRef: 'QS. Az-Zumar: 10',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/039010.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/4068.mp3',
      },
    ],
    translation:
      '"Katakanlah (Muhammad): Wahai hamba-hamba-Ku yang beriman! Bertakwalah kepada Tuhanmu. Bagi orang-orang yang berbuat baik di dunia ini akan memperoleh kebaikan. Dan bumi Allah itu luas. Hanya orang-orang yang bersabarlah yang dicukupkan pahala mereka tanpa batas." (QS. Az-Zumar: 10)',
    tafsirAlMisbah:
      'Dalam Tafsir Al-Misbah, ungkapan bighairi ḥisāb bermakna Allah mencurahkan pahala orang-orang sabar tanpa takaran atau batasan hitung sebagaimana amal lain, karena beratnya perjuangan batin menahan gejolak hawa nafsu demi ketakwaan.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menukil keutamaan ayat ini sebagai pengingat agar penuntut ilmu tidak meremehkan kesabaran dalam ketaatan dan kesulitan, sebab balasan sabar melampaui kalkulasi amal biasa.',
  },
  {
    id: 'penerapan',
    label: 'Penerapan & Karakter',
    icon: 'fa-seedling',
    title: 'Penerapan Sabar Bersama Ikhlas, Tawakal, Optimis & Pantang Menyerah',
    summary:
      'Sabar tidak berdiri sendiri. Ia tumbuh sempurna ketika dirangkai dengan keikhlasan hati, tawakal setelah ikhtiar maksimal, prasangka baik (optimis), dan semangat pantang menyerah.',
    formula: [
      {
        step: '1. Tarik Napas & Istighfar (Pause)',
        desc: 'Jangan merespons ujian saat emosi memuncak. Ucapkan istirja\' atau istighfar untuk menenangkan sistem saraf dan hati.',
      },
      {
        step: '2. Ikhlas Menerima Realitas',
        desc: 'Akui kejadian yang ada sebagai bagian dari skenario terbaik Allah untuk mendewasakan dirimu, tanpa menyalahkan orang lain.',
      },
      {
        step: '3. Evaluasi & Ikhtiar Baru (Pantang Menyerah)',
        desc: 'Ubah rasa kecewa menjadi daftar perbaikan konkret: ubah strategi belajar, minta masukan guru, dan perbaiki doa.',
      },
      {
        step: '4. Tawakal & Optimis (Husnuzan kepada Allah)',
        desc: 'Setelah berusaha maksimal, serahkan hasil sepenuhnya kepada Allah dengan keyakinan bahwa Allah Maha Mengetahui waktu terbaik.',
      },
    ],
    arabic:
      'وَلَنَبْلُوَنَّكُمْ بِشَيْءٍ مِنَ الْخَوْفِ وَالْجُوعِ وَنَقْصٍ مِنَ الْأَمْوَالِ وَالْأَنْفُسِ وَالثَّمَرَاتِ ۗ وَبَشِّرِ الصَّابِرِينَ ۝ الَّذِينَ إِذَا أَصَابَتْهُمْ مُصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    surahRef: 'QS. Al-Baqarah: 155–156',
    audioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/002155.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/162.mp3',
      },
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/002156.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/163.mp3',
      },
    ],
    translation:
      '"Dan Kami pasti akan menguji kamu dengan sedikit ketakutan, kelaparan, kekurangan harta, jiwa, dan buah-buahan. Dan sampaikanlah kabar gembira kepada orang-orang yang sabar, (yaitu) orang-orang yang apabila ditimpa musibah, mereka berkata: Inna lillahi wa inna ilaihi raji\'un." (QS. Al-Baqarah: 155–156)',
    tafsirAlMisbah:
      'Tafsir Al-Misbah menyoroti bahwa kata bi syai’in (dengan sedikit) menunjukkan ujian hidup seberat apa pun tetap jauh lebih kecil daripada nikmat Allah; sedangkan kalimat istirjā‘ meneguhkan kesadaran bahwa segala milik adalah titipan Allah sehingga hati lapang menerimanya.',
    imamSyafiiOpinion:
      'Dalam nasihat dan fikih Imam Asy-Syafi‘i, kesabaran yang sempurna ditunjukkan pada guncangan pertama disertai ucapan istirjā‘, menjaga lisan dari keluhan yang dilarang, serta melanjutkan ikhtiar yang halal dengan tawakal.',
  },
];

export const SIMULASI_SCENARIOS = [
  {
    id: 'snbp',
    title: 'Gagal Lolos Seleksi SNBP / Nilai Tryout Turun',
    category: 'Sabar Menghadapi Musibah & Kegagalan',
    situation:
      'Kamu sudah belajar keras sepanjang kelas XII, namun pengumuman menunjukkan kamu belum lolos jalur undangan sementara beberapa teman dekatmu sudah diterima.',
    pillar: "Shabr 'ala al-Bala' (Sabar Menghadapi Musibah & Ujian)",
    dalil: 'QS. Al-Baqarah: 155–157 & QS. Al-Insyirah: 5–6',
    tafsirAlMisbah:
      'M. Quraish Shihab dalam Tafsir Al-Misbah menjelaskan bahwa rangkaian QS. Al-Baqarah: 155–157 menjanjikan tiga anugerah—ampunan, rahmat, dan petunjuk—bagi mereka yang beristirjā‘, sementara QS. Al-Insyirah: 5–6 menegaskan satu kesulitan selalu diiringi banyak kemudahan.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i berpesan agar mukmin tidak runtuh oleh kegagalan awal: terima takdir dengan ridha, jaga hati dari iri kepada yang berhasil, lalu perbaiki ikhtiar dengan keyakinan bahwa pertolongan Allah selalu menyertai ketekunan.',
    actionSteps: [
      'Ucapkan Inna lillahi wa inna ilaihi raji\'un, izinkan diri merasa sedih secukupnya tanpa menyalahkan Allah.',
      'Ikut mendoakan kebaikan bagi teman yang lolos agar hati terbebas dari iri dengki.',
      'Susun jadwal belajar intensif untuk jalur tes berikutnya (SNBT/Mandiri) dengan strategi evaluasi soal.',
    ],
  },
  {
    id: 'contekan',
    title: 'Tawaran Menyontek Saat Ujian Akhir Sekolah',
    category: 'Sabar Menjauhi Maksiat',
    situation:
      'Di ruang ujian, soal terasa sangat sulit. Teman di sebelahmu membisikkan kunci jawaban dan berkata semua orang melakukannya demi nilai ijazah.',
    pillar: "Shabr 'an al-Ma'ashi (Sabar Menahan Diri dari Maksiat)",
    dalil: 'HR. Muslim (Barangsiapa menipu bukan golongan kami) & QS. An-Nahl: 96',
    tafsirAlMisbah:
      'Tafsir Al-Misbah pada QS. An-Nahl: 96 menegaskan bahwa segala pencapaian duniawi bersifat fana, sedangkan pahala kesabaran dan kejujuran di sisi Allah kekal abadi serta dibalas sesuai amal terbaik.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i menegaskan bahwa kejujuran (‘adālah) adalah mahkota penuntut ilmu; menolak kecurangan meski terasa berat di dunia akan mendatangkan keberkahan ilmu dan keselamatan di akhirat.',
    actionSteps: [
      'Tahan dorongan mencari jalan pintas dengan mengingat bahwa Allah Maha Melihat setiap usaha jujurmu.',
      'Tolak tawaran teman secara halus tanpa merendahkan, lalu fokus mengerjakan semampunya.',
      'Jadikan hasil ujian sebagai cermin jujur kemampuan diri untuk perbaikan ke depan.',
    ],
  },
  {
    id: 'subuh',
    title: 'Kelelahan Menjaga Shalat Subuh & Tadarus di Tengah Tugas Padat',
    category: 'Sabar dalam Ketaatan',
    situation:
      'Tugas proyek sekolah menumpuk hingga larut malam. Saat azan Subuh berkumandang, rasa kantuk sangat berat dan godaan menunda shalat muncul.',
    pillar: "Shabr 'ala Ta'atillah (Sabar dalam Ketaatan)",
    dalil: 'QS. Thaha: 132 & QS. Al-Baqarah: 153',
    tafsirAlMisbah:
      'Dalam Tafsir Al-Misbah, perintah waṣṭabir ‘alaihā pada QS. Thaha: 132 menekankan bahwa mendirikan shalat membutuhkan kesabaran ekstra yang berkesinambungan, dan Allah menjamin keberkahan rezeki serta ketenangan bagi pelakunya.',
    imamSyafiiOpinion:
      'Dalam fikih mazhab Syafi‘i, menjaga shalat fardu tepat waktu adalah kewajiban utama yang tidak tergantikan kesibukan duniawi; keteguhan menunaikannya di waktu Subuh menjadi sumber keberkahan waktu dan kecerdasan akal.',
    actionSteps: [
      'Lawan rasa malas pada detik pertama alarm berbunyi dengan segera berwudhu.',
      'Ingat bahwa shalat adalah sumber kekuatan dan ketenangan batin sebelum menghadapi aktivitas seharian.',
      'Atur manajemen waktu tidur lebih terstruktur agar ibadah dan tugas sekolah berjalan seimbang.',
    ],
  },
  {
    id: 'medsos',
    title: 'Disindir Teman di Grup Kelas / Media Sosial',
    category: 'Sabar Sosial & Akhlak Mulia',
    situation:
      'Komentar atau unggahanmu disalahpahami di grup kelas hingga memicu sindiran tajam yang membuat dadamu sesak dan ingin membalas dengan kata-kata pedas.',
    pillar: 'Sabar Emosional, Santun & Pengendalian Amarah',
    dalil: 'QS. Ali Imran: 134 (Menahan amarah dan memaafkan manusia)',
    tafsirAlMisbah:
      'Tafsir Al-Misbah menyoroti frasa al-kāẓimīn al-ghaiẓ (menahan amarah) ibarat membendung luapan air agar tidak merusak, lalu disempurnakan dengan memaafkan dan berbuat ihsan untuk memadamkan permusuhan.',
    imamSyafiiOpinion:
      'Imam Asy-Syafi‘i terkenal dengan nasihat adabnya bahwa kemuliaan akal tampak saat seseorang sanggup menahan amarah ketika mampu membalas, serta memilih memaafkan demi menjaga ukhuwah.',
    actionSteps: [
      'Tahan jari selama minimal 5 menit sebelum mengetik balasan apa pun saat emosi sedang panas.',
      'Tarik napas dalam, beristighfar, dan klarifikasi masalah secara pribadi (japri) dengan bahasa santun.',
      'Jaga ketenangan hati dengan tidak membalas keburukan dengan keburukan serupa.',
    ],
  },
];

export const QUIZ_BANK: Record<'mudah' | 'sedang' | 'sulit', QuizQuestion[]> = {
  mudah: [
    {
      id: 1,
      question: 'Secara bahasa (etimologi), kata "sabar" berasal dari bahasa Arab al-shabr yang memiliki arti...',
      options: [
        'Menyerah tanpa usaha',
        'Menahan, mencegah, atau tabah',
        'Menghindar dari tanggung jawab',
        'Diam seribu bahasa saat marah',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Sabar bukan berarti menyerah tanpa usaha, melainkan tetap gigih disertai ketenangan hati.',
        'Tepat sekali! Al-shabr secara bahasa berarti menahan diri (al-habs), mencegah, dan tabah menghadapi keadaan.',
        'Kurang tepat. Orang yang sabar justru menghadapi tanggung jawab dengan tekun.',
        'Kurang tepat. Diam saat marah hanyalah sebagian kecil dari menahan lisan, bukan makna lengkap al-shabr.',
      ],
      tpRef: 'TP 1',
    },
    {
      id: 2,
      question: 'Dalam QS. Al-Baqarah ayat 153, Allah Swt. memerintahkan orang-orang beriman untuk memohon pertolongan melalui dua hal, yaitu...',
      options: [
        'Harta dan jabatan',
        'Sabar dan shalat',
        'Puasa dan haji',
        'Ilmu dan kecerdasan',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Harta dan jabatan adalah titipan, bukan dua penolong utama yang disebut dalam QS. Al-Baqarah: 153.',
        'Benar! "Ista\'inu bish-shabri wash-shalah" — Mohonlah pertolongan kepada Allah dengan sabar dan shalat.',
        'Kurang tepat. Puasa dan haji adalah rukun Islam, namun QS. Al-Baqarah: 153 secara khusus menyebut sabar dan shalat.',
        'Kurang tepat. Ilmu sangat penting, namun ayat tersebut menegaskan perpaduan sabar dan shalat.',
      ],
      tpRef: 'TP 1',
    },
    {
      id: 3,
      question: 'Kalimat istirja\' yang dianjurkan diucapkan seorang muslim ketika tertimpa musibah terdapat dalam QS. Al-Baqarah ayat 156, yaitu...',
      options: [
        'Subhanallah walhamdulillah',
        'Inna lillahi wa inna ilaihi raji\'un',
        'La haula wa la quwwata illa billah',
        'Hasbunallah wa ni\'mal wakil',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Ini adalah bacaan tasbih dan tahmid untuk memuji Allah.',
        'Tepat! Kalimat "Inna lillahi wa inna ilaihi raji\'un" mengingatkan bahwa kita milik Allah dan akan kembali kepada-Nya.',
        'Kurang tepat. Kalimat hauqalah bagus dibaca untuk memohon kekuatan, namun kalimat istirja\' adalah "Inna lillahi...".',
        'Kurang tepat. Ini adalah bacaan tawakal saat menghadapi kesulitan besar, sedangkan istirja\' adalah "Inna lillahi...".',
      ],
      tpRef: 'TP 1',
    },
    {
      id: 4,
      question: 'Berikut ini yang termasuk pembagian tiga macam sabar menurut para ulama adalah...',
      options: [
        'Sabar dalam ketaatan, menjauhi maksiat, dan menghadapi musibah',
        'Sabar ketika kaya, ketika tidur, dan ketika bermain',
        'Sabar menunggu pujian, sabar mencari harta, dan sabar berdebat',
        'Sabar di sekolah, di rumah, dan di pasar saja',
      ],
      correctIndex: 0,
      optionFeedback: [
        'Benar sekali! Tiga pilar sabar meliputi: sabar dalam ketaatan, sabar menjauhi maksiat, dan sabar menghadapi musibah.',
        'Kurang tepat. Ketiganya bukan kategori baku pembagian sabar dalam Islam.',
        'Kurang tepat. Sabar mencari pujian justru bertentangan dengan nilai keikhlasan.',
        'Kurang tepat. Itu hanya pembagian tempat, bukan hakikat tiga macam sabar menurut syariat.',
      ],
      tpRef: 'TP 2',
    },
    {
      id: 5,
      question: 'Istilah Arab untuk kesabaran dalam menjalankan perintah dan ibadah kepada Allah Swt. adalah...',
      options: [
        "Shabr 'ala al-Bala'",
        "Shabr 'an al-Ma'ashi",
        "Shabr 'ala Ta'atillah",
        'Shabr al-Jamil',
      ],
      correctIndex: 2,
      optionFeedback: [
        "Kurang tepat. Shabr 'ala al-Bala' adalah sabar dalam menghadapi musibah atau cobaan.",
        "Kurang tepat. Shabr 'an al-Ma'ashi adalah sabar menahan diri dari perbuatan maksiat.",
        "Tepat! Shabr 'ala Ta'atillah berarti tekun dan sabar dalam melaksanakan ketaatan kepada Allah.",
        'Kurang tepat. Shabr al-Jamil berarti kesabaran yang indah tanpa mengeluh kepada makhluk.',
      ],
      tpRef: 'TP 2',
    },
    {
      id: 6,
      question: 'Menahan diri untuk tidak menyontek saat ujian sekolah merupakan contoh nyata dari...',
      options: [
        'Sabar menjauhi maksiat',
        'Sabar menerima musibah',
        'Sabar menunggu keberuntungan',
        'Sikap pasrah tanpa belajar',
      ],
      correctIndex: 0,
      optionFeedback: [
        'Benar! Menyontek adalah perbuatan curang/terlarang, sehingga menahan diri darinya termasuk sabar menjauhi maksiat.',
        'Kurang tepat. Ujian jujur bukan musibah, melainkan kesempatan menjaga integritas dari perbuatan tercela.',
        'Kurang tepat. Menolak menyontek adalah tindakan sadar menjauhi dosa, bukan pasif menunggu nasib.',
        'Kurang tepat. Pelajar muslim tetap wajib belajar maksimal dan mengerjakan dengan jujur.',
      ],
      tpRef: 'TP 2',
    },
    {
      id: 7,
      question: 'Menurut QS. Az-Zumar ayat 10, pahala yang diberikan Allah kepada orang-orang yang bersabar adalah...',
      options: [
        'Sepuluh kali lipat saja',
        'Tujuh ratus kali lipat',
        'Dicukupkan tanpa batas hitungan (bighairi hisab)',
        'Sebanding dengan jumlah kekayaannya',
      ],
      correctIndex: 2,
      optionFeedback: [
        'Kurang tepat. Balasan minimal 10 kali lipat berlaku untuk amal kebaikan umum, sedangkan sabar jauh lebih agung.',
        'Kurang tepat. 700 kali lipat biasa disebut dalam konteks infaq di jalan Allah, sedangkan sabar tanpa batas.',
        'Tepat sekali! "Innama yuwaffash-shabiruna ajrahum bighairi hisab" — pahala orang sabar disempurnakan tanpa batas.',
        'Kurang tepat. Pahala di sisi Allah dinilai dari ketakwaan dan kesabaran, bukan kekayaan.',
      ],
      tpRef: 'TP 3',
    },
    {
      id: 8,
      question: 'Sikap menyerahkan hasil akhir sepenuhnya kepada Allah Swt. setelah berusaha dan berdoa maksimal disebut...',
      options: [
        'Takabur',
        'Tawakal',
        'Riya\'',
        'Pesimis',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Takabur artinya sombong dan merasa paling hebat.',
        'Benar! Tawakal adalah berserah diri kepada Allah setelah mengerahkan ikhtiar terbaik.',
        'Kurang tepat. Riya\' adalah beramal karena ingin dipuji manusia.',
        'Kurang tepat. Pesimis artinya mudah putus asa dan berprasangka buruk terhadap masa depan.',
      ],
      tpRef: 'TP 5',
    },
    {
      id: 9,
      question: 'Dalam hadis riwayat Bukhari dan Muslim, Rasulullah saw. menjelaskan bahwa kesabaran sejati itu diukur pada saat...',
      options: [
        'Setelah masalah selesai setahun kemudian',
        'Pada benturan atau guncangan pertama musibah datang',
        'Ketika semua orang memuji ketabahan kita',
        'Saat kita menceritakan kesedihan di media sosial',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Seiring waktu semua orang bisa tenang, namun ujian sabar sesungguhnya ada di awal kejadian.',
        'Tepat! "Innamash-shabru \'indash-shadmatail ula" — kesabaran sejati terlihat pada benturan pertama.',
        'Kurang tepat. Kesabaran tidak bergantung pada pujian manusia.',
        'Kurang tepat. Mengumbar keluhan di media sosial justru mengurangi nilai kesabaran yang indah.',
      ],
      tpRef: 'TP 1',
    },
    {
      id: 10,
      question: 'Berikut ini yang merupakan pasangan sikap mulia yang harus menyertai kesabaran dalam menghadapi kegagalan adalah...',
      options: [
        'Ikhlas, tawakal, dan optimis',
        'Marah, iri, dan menyalahkan takdir',
        'Putus asa, malas, dan mengeluh',
        'Sombong, acuh, dan keras kepala',
      ],
      correctIndex: 0,
      optionFeedback: [
        'Benar sekali! Sabar berjalan beriringan dengan keikhlasan hati, tawakal kepada Allah, dan optimisme untuk bangkit.',
        'Kurang tepat. Marah dan iri merusak ketenangan hati dan menjauhkan keberkahan.',
        'Kurang tepat. Putus asa adalah lawan dari sifat optimis seorang mukmin.',
        'Kurang tepat. Sombong bertentangan dengan kerendahan hati orang yang sabar.',
      ],
      tpRef: 'TP 5',
    },
  ],
  sedang: [
    {
      id: 11,
      question: 'Mengapa para ulama sering menempatkan "sabar dalam ketaatan" sebagai bentuk kesabaran yang paling membutuhkan konsistensi?',
      options: [
        'Karena ibadah hanya dilakukan setahun sekali',
        'Karena jiwa manusia cenderung menyukai kemalasan sehingga butuh kesungguhan rutin untuk taat setiap hari',
        'Karena ketaatan tidak memiliki pahala jika dilakukan dengan senang hati',
        'Karena sabar dalam ketaatan hanya wajib bagi para guru agama',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Ibadah seperti shalat wajib dilakukan setiap hari sepanjang hidup.',
        'Tepat! Menjaga ibadah dan amal saleh terus-menerus melawan rasa malas adalah ujian kesabaran harian yang besar.',
        'Kurang tepat. Ibadah yang dilakukan dengan senang hati dan ikhlas justru sangat dicintai Allah.',
        'Kurang tepat. Setiap muslim wajib melatih sabar dalam ketaatan, termasuk pelajar.',
      ],
      tpRef: 'TP 2',
    },
    {
      id: 12,
      question: 'Dalam HR. Muslim No. 2999, Rasulullah saw. menyatakan kekagumannya terhadap urusan orang beriman. Apa kunci keajaiban tersebut?',
      options: [
        'Orang beriman tidak pernah mengalami kesulitan hidup sama sekali',
        'Saat mendapat nikmat ia bersyukur, dan saat ditimpa musibah ia bersabar',
        'Orang beriman selalu menang dalam setiap perlombaan dunia',
        'Orang beriman boleh mengeluh asalkan tidak menangis',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Orang beriman justru pasti diuji (QS. Al-Baqarah: 155).',
        'Benar sekali! Syukur saat lapang dan sabar saat sempit menjadikan seluruh keadaan seorang mukmin bernilai kebaikan.',
        'Kurang tepat. Kemenangan sejati seorang mukmin adalah keteguhan iman dan akhlak, bukan selalu menang secara materi.',
        'Kurang tepat. Menangis itu manusiawi, yang dijaga adalah tidak mengeluh penuh amarah atau putus asa.',
      ],
      tpRef: 'TP 3',
    },
    {
      id: 13,
      question: 'Manakah bentuk ujian Allah dalam QS. Al-Baqarah ayat 155 yang secara eksplisit disebutkan sebagai sarana menguji kesabaran manusia?',
      options: [
        'Ketakutan, kelaparan, kekurangan harta, jiwa, dan buah-buahan',
        'Banyaknya hiburan, kemewahan istana, dan pujian manusia',
        'Kebebasan tanpa batas dan tidur yang panjang',
        'Pertengkaran antar tetangga dan kemacetan lalu lintas',
      ],
      correctIndex: 0,
      optionFeedback: [
        'Tepat! Ayat tersebut menyebut ujian berupa sedikit ketakutan, kelaparan, kekurangan harta, jiwa, dan buah-buahan.',
        'Kurang tepat. Meskipun kesenangan juga bisa menjadi ujian syukur, teks QS. Al-Baqarah: 155 menyebut lima bentuk kesulitan tersebut.',
        'Kurang tepat. Itu tidak tercantum dalam redaksi QS. Al-Baqarah ayat 155.',
        'Kurang tepat. Contoh itu terlalu sempit dan bukan redaksi ayat QS. Al-Baqarah: 155.',
      ],
      tpRef: 'TP 1',
    },
    {
      id: 14,
      question: 'Apa hubungan paling tepat antara sikap sabar dan metode dakwah atau penyampaian nasihat kepada sesama teman?',
      options: [
        'Sabar membuat pendakwah diam saja dan tidak perlu mengajak kepada kebaikan',
        'Sabar melatih keteladanan, kelembutan tutur kata, dan tidak mudah marah bila nasihat belum diterima',
        'Sabar berarti memaksakan pendapat dengan suara keras agar teman cepat berubah',
        'Dakwah tidak membutuhkan kesabaran karena tugas manusia hanya menghakimi',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Dakwah tetap berjalan aktif dengan hikmah dan kesabaran.',
        'Benar! Dakwah yang santun, bertanggung jawab, dan ikhlas membutuhkan kesabaran agar menyentuh hati.',
        'Kurang tepat. Kekerasan lisan bertentangan dengan adab dakwah dan sifat sabar.',
        'Kurang tepat. Tugas manusia adalah menyampaikan dengan baik, bukan menghakimi.',
      ],
      tpRef: 'TP 4',
    },
    {
      id: 15,
      question: 'Perhatikan pernyataan berikut: "Rina tetap menjaga shalat Dhuha, jujur saat ulangan, dan tenang saat ayahnya dirawat di rumah sakit." Sikap Rina mencakup...',
      options: [
        'Hanya sabar menghadapi musibah',
        'Ketiga macam sabar sekaligus: ketaatan, menjauhi maksiat, dan menghadapi musibah',
        'Sikap acuh tak acuh terhadap kondisi keluarganya',
        'Hanya sabar dalam menjaga ketaatan saja',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Selain sabar atas sakit ayahnya, Rina juga sabar dalam shalat Dhuha (taat) dan jujur (menjauhi maksiat).',
        'Tepat! Shalat Dhuha (taat), jujur ulangan (menjauhi maksiat curang), dan tenang saat ayah sakit (musibah) mencakup tiga pilar sabar.',
        'Kurang tepat. Tenang dan tabah justru menunjukkan keteguhan hati sambil merawat dan mendoakan ayah.',
        'Kurang tepat. Ada tiga situasi berbeda yang mencerminkan tiga macam sabar secara utuh.',
      ],
      tpRef: 'TP 2',
    },
    {
      id: 16,
      question: 'Salah satu hikmah utama kesabaran bagi kesehatan mental seorang pelajar kelas XII yang menghadapi ujian akhir adalah...',
      options: [
        'Menghilangkan seluruh rasa lelah secara fisik tanpa istirahat',
        'Membantu mengelola stres, berpikir jernih saat mengambil keputusan, dan mencegah putus asa',
        'Membuat nilai otomatis naik meski tidak pernah membuka buku',
        'Menjadikan siswa tidak peduli lagi pada masa depannya',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Tubuh tetap membutuhkan istirahat fisik yang cukup selain kekuatan batin.',
        'Benar! Sabar menjaga regulasi emosi agar pikiran tetap jernih dalam menyusun strategi belajar.',
        'Kurang tepat. Sabar harus selalu dipadukan dengan ikhtiar belajar yang sungguh-sungguh.',
        'Kurang tepat. Orang yang sabar justru peduli masa depan dengan cara yang sehat dan optimis.',
      ],
      tpRef: 'TP 3',
    },
    {
      id: 17,
      question: 'Apakah makna "Shabr al-Jamil" (kesabaran yang indah) seperti yang dicontohkan Nabi Ya\'qub a.s. dalam Al-Qur\'an?',
      options: [
        'Sabar yang dipamerkan di hadapan banyak orang',
        'Kesabaran tanpa mengeluh kepada makhluk dan hanya mengadukan kesedihan kepada Allah',
        'Kesabaran yang dilakukan sambil membalas dendam diam-diam',
        'Menolak bantuan orang lain karena merasa paling kuat',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Kesabaran yang dipamerkan menghilangkan keikhlasan.',
        'Tepat! Shabr al-Jamil adalah kesabaran elegan yang tidak mengumbar keluhan kepada manusia, melainkan mengadu kepada Allah.',
        'Kurang tepat. Menyimpan dendam bertentangan dengan kemuliaan hati orang yang sabar.',
        'Kurang tepat. Sabar tidak melarang kita menerima pertolongan yang baik dari sesama.',
      ],
      tpRef: 'TP 3',
    },
    {
      id: 18,
      question: 'Dalam urutan sikap seorang mukmin saat menghadapi ujian, posisi "tawakal" yang benar adalah...',
      options: [
        'Sebelum melakukan usaha apa pun agar tidak capek',
        'Menggantikan kewajiban belajar dan bekerja',
        'Mengiringi dan menyempurnakan ikhtiar maksimal serta doa yang sungguh-sungguh',
        'Hanya dilakukan ketika semua cara sudah gagal total',
      ],
      correctIndex: 2,
      optionFeedback: [
        'Kurang tepat. Berserah diri tanpa berusaha bukan tawakal, melainkan sikap pasif/malas.',
        'Kurang tepat. Islam mewajibkan ikhtiar terlebih dahulu sebagaimana pesan "ikatlah untamu lalu bertawakallah".',
        'Benar! Tawakal mengiringi ikhtiar maksimal dengan hati yang bersandar kepada ketetapan Allah.',
        'Kurang tepat. Tawakal dilakukan sejak awal niat, saat berikhtiar, hingga menerima hasil.',
      ],
      tpRef: 'TP 5',
    },
    {
      id: 19,
      question: 'Mengapa seseorang yang ikhlas cenderung lebih mudah bersabar ketika usahanya belum dihargai oleh orang lain?',
      options: [
        'Karena orientasi utamanya adalah ridha Allah, bukan tepuk tangan manusia',
        'Karena ia tidak punya target dan cita-cita hidup',
        'Karena ia memang tidak suka bergaul dengan teman sebaya',
        'Karena ia yakin orang lain pasti salah menilai dirinya',
      ],
      correctIndex: 0,
      optionFeedback: [
        'Tepat sekali! Ketika niat ditujukan untuk Allah (ikhlas), kekecewaan akibat kurangnya apresiasi manusia tidak menggoyahkan langkah.',
        'Kurang tepat. Orang ikhlas tetap punya target tinggi dan etos kerja unggul.',
        'Kurang tepat. Keikhlasan tidak membuat seseorang menjauh dari pergaulan sosial.',
        'Kurang tepat. Sikap selalu merasa paling benar justru mendekati kesombongan.',
      ],
      tpRef: 'TP 5',
    },
    {
      id: 20,
      question: 'Berdasarkan QS. Al-Insyirah ayat 5–6 ("Sesungguhnya bersama kesulitan ada kemudahan"), cara pandang optimis seorang siswa adalah...',
      options: [
        'Menunggu kemudahan datang sendiri tanpa mengerjakan tugas',
        'Meyakini bahwa di balik setiap soal sulit dan kegagalan selalu ada peluang belajar dan jalan keluar dari Allah',
        'Menghindari semua tantangan agar tidak pernah bertemu kesulitan',
        'Membanding-bandingkan kesulitan diri dengan orang lain untuk mengeluh',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Kemudahan ditemukan oleh mereka yang sabar dan terus berikhtiar.',
        'Benar! Ayat tersebut menanamkan optimisme bahwa kemudahan hadir beriringan dengan perjuangan menghadapi kesulitan.',
        'Kurang tepat. Menghindari tantangan menghambat pertumbuhan potensi diri.',
        'Kurang tepat. Membandingkan diri untuk mengeluh hanya melemahkan semangat.',
      ],
      tpRef: 'TP 4',
    },
  ],
  sulit: [
    {
      id: 21,
      question: 'Studi Kasus: Fauzan gagal lolos seleksi masuk PTN impiannya padahal ia juara kelas. Teman-temannya mulai bertanya dan sebagian menyindir. Langkah penerapan sabar paling komprehensif bagi Fauzan adalah...',
      options: [
        'Menutup akun komunikasi dan berhenti belajar untuk semua jalur tes lainnya',
        'Membalas sindiran di media sosial agar orang tahu betapa keras usahanya',
        'Beristirja\', menerima realitas dengan ikhlas, mengevaluasi strategi soal SNBT, dan bertawakal melanjutkan ikhtiar',
        'Menganggap belajar tidak berguna karena semua ditentukan oleh keberuntungan semata',
      ],
      correctIndex: 2,
      optionFeedback: [
        'Kurang tepat. Menyerah pada jalur tes berikutnya berarti kehilangan sikap optimis dan pantang menyerah.',
        'Kurang tepat. Membalas sindiran hanya menguras energi dan menunjukkan hilangnya kendali diri.',
        'Tepat sekali! Fauzan memadukan sabar atas musibah, ikhlas, evaluasi ikhtiar nyata, serta tawakal.',
        'Kurang tepat. Belajar tetap wajib sebagai bentuk ikhtiar yang bernilai ibadah di sisi Allah.',
      ],
      tpRef: 'TP 4 & TP 5',
    },
    {
      id: 22,
      question: 'Studi Kasus: Seorang pengurus Rohis mengajak teman-temannya menjaga kebersihan masjid sekolah, namun ajakannya ditertawakan dan diabaikan. Manakah respon yang paling mencerminkan perpaduan sabar dan adab dakwah?',
      options: [
        'Memarahi teman-temannya di depan umum agar mereka merasa malu',
        'Berhenti berbuat baik karena merasa percuma menasihati orang lain',
        'Tetap tersenyum santun, memberi contoh langsung membersihkan masjid dengan ikhlas, dan terus mengajak dengan bijak',
        'Melaporkan seluruh teman yang tertawa agar mendapat sanksi berat',
      ],
      correctIndex: 2,
      optionFeedback: [
        'Kurang tepat. Memarahi di depan umum melanggar adab dakwah dan menjauhkan simpati teman.',
        'Kurang tepat. Kebaikan tidak boleh berhenti hanya karena respon orang lain belum sesuai harapan.',
        'Benar! Keteladanan nyata (dakwah bil-hal), santun, ikhlas, dan sabar adalah metode paling efektif menyentuh hati.',
        'Kurang tepat. Pendekatan persuasif dan sabar lebih utama sebelum tindakan disipliner.',
      ],
      tpRef: 'TP 4 & TP 5',
    },
    {
      id: 23,
      question: 'Mengapa seseorang bisa tampak tenang di luar saat terkena masalah, tetapi belum tentu mencapai derajat sabar yang sempurna dalam Islam?',
      options: [
        'Karena dalam Islam sabar wajib disertai teriakan agar masalah cepat selesai',
        'Karena bila hatinya masih dipenuhi dendam, suuzan kepada Allah, atau menunda ikhtiar perbaikan, hakikat sabar batin belum terpenuhi',
        'Karena orang yang tenang pasti menyembunyikan niat curang',
        'Karena sabar hanya sah apabila disaksikan oleh tokoh masyarakat',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Islam justru menganjurkan ketenangan lisan dan menghindari ratapan berlebihan.',
        'Tepat! Sabar sejati mencakup ketenangan lahir dan kebersihan batin dari suuzan kepada Allah serta tetap berikhtiar.',
        'Kurang tepat. Ketenangan lahir bisa merupakan latihan pengendalian diri yang baik, tinggal menyempurnakan isi hatinya.',
        'Kurang tepat. Sabar adalah urusan keikhlasan hati dengan Allah, tidak perlu disaksikan manusia.',
      ],
      tpRef: 'TP 1 & TP 3',
    },
    {
      id: 24,
      question: 'Analisis Dalil: Mengapa pada QS. Al-Baqarah ayat 157 Allah memberikan tiga anugerah sekaligus (shalawat/ampunan, rahmat, dan petunjuk) kepada orang yang mengucapkan istirja\' saat musibah?',
      options: [
        'Karena mereka sekadar mengucapkan kalimat Arab tanpa memahami maknanya',
        'Karena pengakuan tulus bahwa diri dan segala nikmat adalah milik Allah melahirkan keikhlasan dan ketundukan yang dicintai-Nya',
        'Karena musibah otomatis menghapus seluruh kewajiban shalat lima waktu',
        'Karena orang yang tertimpa musibah bebas berbuat apa saja tanpa aturan',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Ucapan lisan yang bernilai tinggi adalah yang sejalan dengan kesadaran dan keikhlasan hati.',
        'Benar! Kesadaran penuh bahwa semua milik Allah melahirkan kerelaan hati, sehingga layak meraih ampunan, rahmat, dan petunjuk.',
        'Kurang tepat. Kewajiban ibadah tetap berlaku bagi setiap mukmin yang berakal.',
        'Kurang tepat. Musibah justru melatih kepatuhan, bukan membebaskan dari aturan syariat.',
      ],
      tpRef: 'TP 1 & TP 3',
    },
    {
      id: 25,
      question: 'Studi Kasus: Di tengah kesulitan ekonomi keluarga menjelang kelulusan SMA, Nadia membantu orang tuanya berjualan sepulang sekolah sambil tetap belajar malam hari. Nilai sabar apa yang paling menonjol?',
      options: [
        'Sabar menunggu belas kasihan dari teman sekelasnya',
        'Perpaduan sabar menghadapi ujian ekonomi, sabar dalam ketaatan berbakti pada orang tua, dan etos pantang menyerah',
        'Sikap mengorbankan pendidikan demi mencari keuntungan sesaat',
        'Menghindari pergaulan sekolah karena merasa rendah diri',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Nadia justru proaktif bekerja keras dan mandiri.',
        'Tepat sekali! Nadia menunjukkan ketangguhan mental, bakti kepada orang tua, dan kesungguhan menjaga pendidikannya.',
        'Kurang tepat. Nadia tetap belajar di malam hari, artinya ia menyeimbangkan tanggung jawab keluarga dan pendidikannya.',
        'Kurang tepat. Kesulitan ekonomi bukan hal memalukan, melainkan ladang kemuliaan jika disikapi dengan sabar.',
      ],
      tpRef: 'TP 2, TP 4 & TP 5',
    },
    {
      id: 26,
      question: 'Manakah perbedaan paling mendasar antara sikap "sabar yang aktif" dengan sikap "fatalistik/menyerah pada keadaan"?',
      options: [
        'Sabar aktif penuh keluhan, sedangkan menyerah tidak pernah mengeluh',
        'Sabar aktif menerima realitas dengan tenang lalu berikhtiar mencari solusi; menyerah berhenti berusaha dan menyalahkan nasib',
        'Tidak ada perbedaan keduanya karena sama-sama diam di tempat',
        'Sabar aktif hanya berlaku untuk urusan dunia, sedangkan menyerah untuk ibadah',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Justru sabar aktif menjaga lisan dari keluhan dan fokus pada solusi.',
        'Benar! Islam menolak fatalisme pasif; sabar adalah landasan ketenangan untuk melangkah memperbaiki keadaan.',
        'Kurang tepat. Keduanya sangat berbeda secara akidah dan produktivitas amal.',
        'Kurang tepat. Keduanya tidak tepat jika dipisahkan begitu; dalam ibadah dan dunia, Islam mengajarkan ikhtiar aktif.',
      ],
      tpRef: 'TP 1 & TP 4',
    },
    {
      id: 27,
      question: 'Dalam menghadapi godaan tren negatif di media sosial (seperti menyebar hoaks atau cyberbullying demi viralitas), bentuk "Shabr \'an al-Ma\'ashi" yang tepat adalah...',
      options: [
        'Ikut berkomentar pedas menggunakan akun anonim agar tidak ketahuan',
        'Menahan diri dari mencari sensasi haram, melakukan tabayyun (cek fakta), dan menyebar konten bermanfaat meski sedikit pengikut',
        'Memblokir seluruh aplikasi belajar online di ponsel',
        'Membiarkan fitnah menyebar selama bukan diri kita yang menjadi korban',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Akun anonim tidak menyembunyikan amal kita dari pengawasan Allah Swt.',
        'Tepat! Menahan nafsu mengejar viralitas negatif dan konsisten menjaga adab digital adalah wujud sabar menjauhi maksiat modern.',
        'Kurang tepat. Media digital sangat bermanfaat untuk belajar jika digunakan dengan bijak.',
        'Kurang tepat. Peduli dan mencegah hoaks termasuk tanggung jawab moral muslim.',
      ],
      tpRef: 'TP 2 & TP 4',
    },
    {
      id: 28,
      question: 'Bagaimana kaitan antara sabar dalam menghadapi ujian dengan pembinaan karakter "ikhlas" dan "tanggung jawab"?',
      options: [
        'Sabar melatih seseorang menunda tugas agar tidak stres',
        'Ujian yang dihadapi dengan sabar memurnikan niat (ikhlas) dan menjaga konsistensi menunaikan amanah (tanggung jawab) meski situasi sulit',
        'Tanggung jawab hanya muncul jika kondisi selalu aman dan nyaman',
        'Ikhlas membuat seseorang tidak perlu bertanggung jawab atas kesalahannya',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Menunda tugas tanpa alasan justru mengurangi tanggung jawab.',
        'Benar sekali! Kesulitan menguji apakah kita tetap bertanggung jawab dan tulus ketika keadaan tidak nyaman.',
        'Kurang tepat. Kualitas tanggung jawab sejati justru teruji saat menghadapi hambatan.',
        'Kurang tepat. Orang yang ikhlas dan sabar berani mengakui kesalahan lalu memperbaikinya.',
      ],
      tpRef: 'TP 5',
    },
    {
      id: 29,
      question: 'Ketika seorang siswa merasa doa-doanya untuk lulus ujian belum segera dikabulkan sesuai keinginannya, sikap sabar dan husnuzan yang tepat adalah...',
      options: [
        'Berhenti berdoa karena merasa Allah tidak mendengarkan',
        'Terus berdoa dengan khusyuk, percaya bahwa Allah mengabulkan dengan cara, waktu, atau pengganti yang lebih baik',
        'Mencari jalan pintas mistis agar keinginannya cepat terwujud',
        'Marah kepada guru dan orang tua karena merasa kurang didoakan',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Berhenti berdoa tanda ketidaksabaran dan suuzan kepada rahmat Allah.',
        'Tepat! Allah Maha Mengetahui kapan dan dalam bentuk apa doa hamba-Nya paling baik diwujudkan.',
        'Kurang tepat. Jalan pintas mistis bertentangan dengan tauhid dan kemurnian akidah Islam.',
        'Kurang tepat. Menyalahkan orang lain tidak menyelesaikan masalah dan merusak adab.',
      ],
      tpRef: 'TP 4 & TP 5',
    },
    {
      id: 30,
      question: 'Kesimpulan utuh dari keterkaitan antara sabar, ikhtiar, dan keutamaan akhlak bagi lulusan SMAN 2 Kuala Mandor B adalah...',
      options: [
        'Sabar cukup dipahami sebagai teori hafalan untuk mendapat nilai ujian PAI saja',
        'Kesabaran adalah kompas hidup yang membentuk pelajar tangguh, berintegritas, berempati, dan siap berkontribusi positif di masyarakat',
        'Sabar hanya diperlukan ketika seseorang sudah berusia lanjut',
        'Kegagalan adalah akhir segalanya sehingga kesabaran tidak banyak berpengaruh',
      ],
      correctIndex: 1,
      optionFeedback: [
        'Kurang tepat. Nilai utama pendidikan agama adalah pengamalan nyata dalam kehidupan, bukan sekadar hafalan.',
        'Tepat sekali! Sabar membentuk ketangguhan karakter, integritas moral, dan optimisme berkarya sepanjang hayat.',
        'Kurang tepat. Masa muda SMA justru masa krusial membangun fondasi kesabaran dan kendali diri.',
        'Kurang tepat. Dengan sabar dan pantang menyerah, kegagalan menjadi batu loncatan menuju kesuksesan.',
      ],
      tpRef: 'TP 1 - TP 5',
    },
  ],
};

export const SORT_GAME_ITEMS: SortGameItem[] = [
  {
    id: 'g1',
    text: 'Bangun Subuh tepat waktu meski semalam belajar larut',
    category: 'taat',
    explanation: 'Menjaga shalat Subuh di tengah rasa kantuk adalah contoh sabar dalam ketaatan.',
  },
  {
    id: 'g2',
    text: 'Menolak ajakan menyontek saat ujian berlangsung',
    category: 'maksiat',
    explanation: 'Menahan diri dari kecurangan termasuk sabar menjauhi maksiat.',
  },
  {
    id: 'g3',
    text: 'Mengucapkan istirja\' saat gagal lolos seleksi masuk kampus',
    category: 'musibah',
    explanation: 'Menerima kegagalan dengan lapang dada adalah sabar menghadapi musibah.',
  },
  {
    id: 'g4',
    text: 'Konsisten membaca Al-Qur\'an setiap hari meski sibuk sekolah',
    category: 'taat',
    explanation: 'Istiqamah beribadah setiap hari membutuhkan kesabaran dalam ketaatan.',
  },
  {
    id: 'g5',
    text: 'Menahan jari dari komentar julid atau hoaks di media sosial',
    category: 'maksiat',
    explanation: 'Menjaga lisan dan tulisan digital dari dosa adalah sabar menjauhi maksiat.',
  },
  {
    id: 'g6',
    text: 'Tabah merawat orang tua yang sedang sakit dengan ikhlas',
    category: 'musibah',
    explanation: 'Menguatkan hati saat keluarga diuji sakit adalah sabar menghadapi musibah.',
  },
  {
    id: 'g7',
    text: 'Menunaikan puasa sunnah Senin-Kamis di cuaca terik',
    category: 'taat',
    explanation: 'Beribadah di tengah rasa lapar dan haus adalah sabar dalam ketaatan.',
  },
  {
    id: 'g8',
    text: 'Tidak membalas hinaan teman dengan kata-kata kotor',
    category: 'maksiat',
    explanation: 'Mengendalikan amarah agar tidak berbuat dosa lisan adalah sabar menjauhi maksiat.',
  },
  {
    id: 'g9',
    text: 'Tetap optimis berjualan membantu keluarga saat ekonomi sulit',
    category: 'musibah',
    explanation: 'Menghadapi himpitan ekonomi tanpa putus asa adalah sabar menghadapi ujian hidup.',
  },
];

export const MEMORY_GAME_PAIRS = [
  { id: 'm1', term: 'QS. Al-Baqarah: 153', match: 'Mohon pertolongan dengan sabar & shalat' },
  { id: 'm2', term: 'QS. Az-Zumar: 10', match: 'Pahala orang sabar tanpa batas (bighairi hisab)' },
  { id: 'm3', term: "Shabr 'ala Ta'atillah", match: 'Sabar istiqamah dalam ketaatan' },
  { id: 'm4', term: "Shabr 'an al-Ma'ashi", match: 'Sabar menahan diri dari maksiat' },
  { id: 'm5', term: 'Kalimat Istirja\'', match: 'Inna lillahi wa inna ilaihi raji\'un' },
  { id: 'm6', term: 'Tawakal', match: 'Berserah kepada Allah setelah ikhtiar maksimal' },
];

export const INITIAL_REFLECTIONS: ReflectionNote[] = [
  {
    id: 'note-shaka',
    name: 'Shaka',
    feeling: 'Tenang & Optimis',
    message:
      'Awalnya saya sempat cemas memikirkan ujian kelulusan kelas XII. Setelah memahami tiga macam sabar dan tawakal, hati terasa lebih lega untuk fokus belajar dan jujur tanpa menyontek!',
    color: 'emerald',
    timestamp: 'Hari ini · XII IPA',
  },
  {
    id: 'note-haflasea',
    name: 'Haflasea',
    feeling: 'Terinspirasi',
    message:
      'Bagian paling berkesan adalah hadis tentang sabar di benturan pertama dan simulasi respon ujian hidup. Ternyata sabar bukan pasrah diam, tapi bangkit berikhtiar dengan hati yang ikhlas.',
    color: 'amber',
    timestamp: 'Hari ini · XII IPS',
  },
];

export const APPS_SCRIPT_CODE = `/**
 * Google Apps Script Backend (Code.gs)
 * Papan Refleksi Kolaboratif - PAI Kelas XII SMAN 2 Kuala Mandor B
 * Cara pasang:
 * 1. Buka Google Spreadsheet baru -> beri nama sheet pertama: "Refleksi"
 * 2. Buat header kolom A1:E1 -> Timestamp | Nama | Perasaan | Pesan | Warna
 * 3. Klik Ekstensi > Apps Script -> tempel seluruh kode ini -> Simpan
 * 4. Klik Terapkan (Deploy) > Deployment baru > Aplikasi Web (Web App)
 *    - Jalankan sebagai: Saya (Me)
 *    - Yang memiliki akses: Siapa saja (Anyone)
 * 5. Salin URL Web App ke pengaturan Spreadsheet di aplikasi pembelajaran.
 */

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Refleksi') || ss.getSheets()[0];
  var data = sheet.getDataRange().getValues();
  var results = [];

  for (var i = 1; i < data.length; i++) {
    if (data[i][1]) {
      results.push({
        id: 'sheet-' + i,
        timestamp: data[i][0] ? String(data[i][0]) : 'Tersimpan',
        name: String(data[i][1]),
        feeling: String(data[i][2] || 'Tenang & Optimis'),
        message: String(data[i][3] || ''),
        color: String(data[i][4] || 'emerald')
      });
    }
  }

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'success', notes: results.reverse() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Refleksi') || ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Nama', 'Perasaan', 'Pesan', 'Warna']);
    }

    var body = JSON.parse(e.postData.contents);
    var now = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm');

    sheet.appendRow([
      now,
      body.name || 'Siswa',
      body.feeling || 'Tenang & Optimis',
      body.message || '',
      body.color || 'emerald'
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', timestamp: now }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export const DEFAULT_CURRICULUM: LearningCurriculum = {
  isCustom: false,
  meta: {
    subject: 'Pendidikan Agama Islam',
    gradeLevel: 'Kelas XII',
    topicTitle: 'Sabar dalam Menghadapi Ujian dan Cobaan',
    subtitle: 'Kelas XII · Pendidikan Agama Islam',
    heroDescription:
      'Pahami hakikat sabar bukan sekadar diam, melainkan energi aktif untuk teguh dalam ketaatan, menjauhi maksiat, dan bangkit menghadapi ujian hidup dengan hati yang ikhlas dan tawakal.',
    schoolName: 'SMAN 2 Kuala Mandor B',
    teacherName: 'Yahya, S.Pd.I.',
  },
  tujuan: TUJUAN_PEMBELAJARAN as LearningCurriculum['tujuan'],
  pemantik: PERTANYAAN_PEMANTIK as LearningCurriculum['pemantik'],
  materi: MATERI_TABS as unknown as LearningCurriculum['materi'],
  simulasi: SIMULASI_SCENARIOS,
  quizBank: QUIZ_BANK,
  games: {
    sortCategories: [
      { id: 'taat', label: 'Sabar dalam Ketaatan', sublabel: 'Istiqamah beribadah & kebaikan', color: 'emerald' },
      { id: 'maksiat', label: 'Sabar Menjauhi Maksiat', sublabel: 'Menolak dosa & kecurangan', color: 'sky' },
      { id: 'musibah', label: 'Sabar Menghadapi Musibah', sublabel: 'Tabah & bangkit saat diuji', color: 'amber' },
    ],
    sortItems: SORT_GAME_ITEMS,
    memoryPairs: MEMORY_GAME_PAIRS,
  },
  kesimpulan: {
    quoteRef: 'QS. Al-Insyirah: 5–6',
    quoteArabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    quoteAudioTracks: [
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/094005.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/6095.mp3',
      },
      {
        primary: 'https://everyayah.com/data/Husary_128kbps/094006.mp3',
        fallback: 'https://cdn.islamic.network/quran/audio/128/ar.husary/6096.mp3',
      },
    ],
    quoteText:
      '"Maka sesungguhnya bersama kesulitan ada kemudahan. Sesungguhnya bersama kesulitan ada kemudahan." (QS. Al-Insyirah: 5–6)',
    quoteTafsirAlMisbah:
      'M. Quraish Shihab dalam Tafsir Al-Misbah menggarisbawahi penggunaan bentuk definitif pada al-‘usr (satu kesulitan yang sama) dan bentuk indefinitif pada yusran (beragam kemudahan yang berlipat), serta huruf ma‘a (bersama): kemudahan hadir mengiringi kesulitan bagi siapa saja yang sabar dan terus berusaha.',
    quoteImamSyafii:
      'Imam Asy-Syafi‘i dalam syair hikmahnya berpesan agar hati bersabar menghadapi ujian waktu, karena satu kesulitan yang diapit dua kemudahan dari Allah tidak akan pernah mengalahkan harapan hamba yang bertawakal.',
    commitments: [
      'Mengucapkan istirja\' (Inna lillahi...) atau istighfar saat mendapat kabar kurang menyenangkan.',
      'Menjaga shalat lima waktu dan belajar konsisten meski merasa lelah (sabar dalam ketaatan).',
      'Menolak menyontek, plagiat, atau komentar negatif di media sosial (sabar menjauhi maksiat).',
      'Mengevaluasi kegagalan dengan tenang lalu bangkit berikhtiar kembali (optimis & pantang menyerah).',
      'Menyampaikan nasihat kepada teman dengan bahasa santun, ikhlas, dan peduli.',
    ],
  },
  refleksi: {
    guidingQuestions: [
      {
        title: '1. Pemahaman Baru',
        prompt: 'Hal apa dari materi sabar yang paling mengubah cara pandangmu hari ini?',
      },
      {
        title: '2. Evaluasi Diri',
        prompt: 'Dari 3 pilar sabar, bagian mana yang masih paling menantang bagimu?',
      },
      {
        title: '3. Aksi Nyata',
        prompt: 'Satu langkah sabar apa yang akan kamu praktikkan minggu ini?',
      },
    ],
    initialNotes: INITIAL_REFLECTIONS,
  },
};
