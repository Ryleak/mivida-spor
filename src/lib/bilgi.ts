/**
 * Genel bilgi rehberi: antrenman, uyku, nefes ve takviye. Kişisel veri içermez.
 * Metinler makalelerden kopyalanmadı; bulgular kendi cümlelerimizle özetlendi.
 */

export interface BilgiBolumu {
  baslik: string;
  /** Yapılacaklar ya da açıklamalar; her biri tek fikir. */
  maddeler: readonly string[];
}

export interface BilgiKonusu {
  id: string;
  ad: string;
  ozet: string;
  bolumler: readonly BilgiBolumu[];
  /** KAYNAKLAR içindeki kimlikler. */
  kaynaklar: readonly string[];
}

export interface Kaynak {
  id: string;
  atif: string;
  bulgu: string;
}

export const KAYNAKLAR: readonly Kaynak[] = [
  {
    id: 'pelland2026',
    atif: 'Pelland ve ark. (2026), Sports Medicine',
    bulgu:
      'Haftalık set sayısı arttıkça kas büyümesi artıyor ama her ek setin katkısı giderek azalıyor. Hacim eşitlendiğinde haftada kaç kez çalışıldığının etkisi küçük.',
  },
  {
    id: 'robinson2024',
    atif: 'Robinson ve ark. (2024), Sports Medicine',
    bulgu:
      'Set tükenişe yaklaştıkça kas büyümesi artıyor; güç kazancı ise tükenişe ne kadar yaklaşıldığına pek bağlı değil.',
  },
  {
    id: 'kubo2019',
    atif: 'Kubo, Ikebukuro ve Yata (2019), Eur J Appl Physiol',
    bulgu:
      'Tam derinlikte squat, yarım squata göre kalçayı ve iç bacağı belirgin şekilde daha fazla büyüttü; ön bacakta fark çıkmadı. Rectus femoris iki grupta da büyümedi.',
  },
  {
    id: 'maeo2021',
    atif: 'Maeo ve ark. (2021), Med Sci Sports Exerc',
    bulgu:
      'Oturarak yapılan leg curl, yatarak yapılana göre arka bacağı daha çok büyüttü; kalça bükülü olunca arka bacak daha uzun boyda çalışıyor.',
  },
  {
    id: 'maeo2023',
    atif: 'Maeo ve ark. (2023), Eur J Sport Sci',
    bulgu:
      'Kol baş üstündeyken yapılan triceps uzatması, kol gövde yanındayken yapılan pushdowna göre tricepsi daha çok büyüttü.',
  },
  {
    id: 'plotkin2023',
    atif: 'Plotkin ve ark. (2023), Front Physiol',
    bulgu:
      'Hip thrust ve squat kalçayı benzer oranda büyüttü; squat ayrıca ön ve iç bacağı da büyüttü.',
  },
  {
    id: 'wolf2023',
    atif: 'Wolf ve ark. (2023), Int J Strength Cond',
    bulgu:
      'Tam ve kısmi hareket genişliği arasında belirgin üstünlük çıkmadı; kasın gerilmiş olduğu bölümde çalışmanın avantajlı olabileceğine dair işaretler var.',
  },
  {
    id: 'singer2024',
    atif: 'Singer ve ark. (2024), Front Sports Act Living',
    bulgu:
      'Setler arası 60 saniyeden uzun dinlenme kas büyümesi için biraz daha iyi; 90 saniyenin ötesinde belirgin ek fayda görülmedi.',
  },
  {
    id: 'fradkin2010',
    atif: 'Fradkin, Zazryn ve Smoliga (2010), J Strength Cond Res',
    bulgu:
      '32 çalışmada ısınma, bakılan performans ölçütlerinin %79’unda iyileşme sağladı; zarar verdiğine dair kanıt az.',
  },
  {
    id: 'behm2016',
    atif: 'Behm ve ark. (2016), Appl Physiol Nutr Metab',
    bulgu:
      'Hareketli esnetme hemen sonraki performansı az da olsa artırdı (yaklaşık %1). Aynı kası 60 saniye ve üstü sabit esnetmek yaklaşık %5 düşürdü; daha kısası çok az etkiledi.',
  },
  {
    id: 'ribeiro2020',
    atif: 'Ribeiro ve ark. (2020), Int J Environ Res Public Health',
    bulgu:
      'Squat ve bench press öncesinde yalnız çok hafif bir ısınma seti yetmedi; çalışma ağırlığının %80’ine çıkan set daha iyi hız ve iş sağladı. Farklar çoğunlukla küçüktü.',
  },
  {
    id: 'arakawa2025',
    atif: 'Arakawa ve ark. (2025), Int J Exerc Sci',
    bulgu:
      'Bulgarian split squatta ön ayak sehpadan uzaktayken kalçaya binen yük yaklaşık %30 fazlaydı; gövdeyi öne eğmek de artırdı. 9 erkekle, ağırlıksız yapılan küçük bir çalışma; kas büyümesi ölçülmedi.',
  },
  {
    id: 'barakat2020',
    atif: 'Barakat ve ark. (2020), Strength Cond J',
    bulgu:
      'Antrenmanlı kişiler de aynı anda yağ verip kas kazanabiliyor; yüksek protein, ilerleyen ağırlık antrenmanı, ılımlı kalori açığı ve yeterli uyku şart.',
  },
  {
    id: 'murphy2022',
    atif: 'Murphy ve Koehler (2022), Scand J Med Sci Sports',
    bulgu:
      'Kalori açığı büyüdükçe kas kazancı azalıyor; günde yaklaşık 500 kcal açıkta kazanç neredeyse sıfıra iniyor. Güç kazancı açıktan daha az etkileniyor.',
  },
  {
    id: 'morton2018',
    atif: 'Morton ve ark. (2018), Br J Sports Med',
    bulgu:
      'Ağırlık antrenmanıyla birlikte proteini artırmak kas kazancını artırıyor; fayda günde yaklaşık 1,6 g/kg civarında düzleşiyor, üst güven sınırı 2,2 g/kg.',
  },
  {
    id: 'nedeltcheva2010',
    atif: 'Nedeltcheva ve ark. (2010), Ann Intern Med',
    bulgu:
      'Aynı kalori açığında 5,5 saat uyuyanlar 8,5 saat uyuyanlar kadar kilo verdi ama verdikleri kilonun çok daha azı yağ, çok daha fazlası yağsız kütleydi.',
  },
  {
    id: 'lamon2021',
    atif: 'Lamon ve ark. (2021), Physiol Rep',
    bulgu:
      'Tek gece uykusuzluk, yemekten sonraki kas protein yapımını yaklaşık %18 düşürdü; kortizol yükseldi, testosteron düştü.',
  },
  {
    id: 'schumann2022',
    atif: 'Schumann ve ark. (2022), Sports Medicine',
    bulgu:
      'Ağırlık antrenmanına dayanıklılık antrenmanı eklemek kas büyümesini ve en yüksek kuvveti belirgin baltalamadı; patlayıcı güç ise etkilendi.',
  },
  {
    id: 'hackett2013',
    atif: 'Hackett ve Chow (2013), J Strength Cond Res',
    bulgu:
      'Nefesi tutarak kaldırmak (Valsalva) karın içi basıncı en çok yükseltti; nefes vererek kaldırmak daha düşük basınç oluşturdu.',
  },
  {
    id: 'illi2012',
    atif: 'Illi ve ark. (2012), Sports Medicine',
    bulgu: 'Solunum kaslarını çalıştırmak dayanıklılık performansını artırdı.',
  },
  {
    id: 'weitzberg2002',
    atif: 'Weitzberg ve Lundberg (2002), Am J Respir Crit Care Med',
    bulgu: 'Mırıldanırken burundaki nitrik oksit, sessiz nefes vermeye göre yaklaşık 15 kat arttı.',
  },
  {
    id: 'eherer2012',
    atif: 'Eherer ve ark. (2012), Am J Gastroenterol',
    bulgu:
      'Düzenli diyafram nefesi çalışması reflü hastalarında yemek borusuna kaçan asidi azalttı ve yaşam kalitesini artırdı.',
  },
  {
    id: 'ramezani2019',
    atif: 'Ramezani Ahmadi ve ark. (2019), Clin Nutr',
    bulgu: 'Glutamin takviyesi kas kütlesine ve kas performansına anlamlı katkı sağlamadı.',
  },
];

export const BILGI_KONULARI: readonly BilgiKonusu[] = [
  {
    id: 'kas-buyutme',
    ad: 'Kas büyütmenin temelleri',
    ozet: 'Set sayısı, tükenişe yakınlık, ilerleme ve hafif hafta',
    kaynaklar: ['pelland2026', 'robinson2024', 'singer2024'],
    bolumler: [
      {
        baslik: 'Yap',
        maddeler: [
          'Her kası haftada en az 2 kez çalıştır; haftalık seti iki seansa bölmek her seansı daha verimli yapar.',
          'Kas başına haftada 10–20 doğrudan set iyi bir başlangıç aralığıdır. Yeni başlıyorsan alt uçtan başla.',
          'Çok eklemli hareketlerde yardımcı kaslar için seti yarım say: bench press triceps için yarım set sayılır.',
          'Setleri 0–3 tekrar kala bitir (RIR 0–3). Ağır squat ve deadliftte 1–3, makine ve tek eklemlilerde 0–1.',
          'Çift ilerleme kullan: bütün setlerde tekrar aralığının üstüne çıkınca ağırlığı en küçük adımla artır, aralığın altından yeniden başla.',
          'Ağır çok eklemlilerde setler arası 2–3 dk, tek eklemlilerde 60–90 sn dinlen.',
          '5–7 haftada bir ya da performans iki hafta üst üste düşünce bir hafta set sayısını yarıya indir.',
        ],
      },
      {
        baslik: 'Yapma',
        maddeler: [
          'Her seti tükenişe kadar zorlama; ağır çok eklemlilerde bu sakatlık riskini ve toparlanma süresini artırır, ek kazanç getirmez.',
          'Seti yarıda bırakacak kadar kısa dinlenme yapma; 60 saniyenin altı kas büyümesi için biraz daha zayıf.',
          'Programı her hafta değiştirme; ilerlemeyi ancak aynı hareketleri tekrarlayınca görebilirsin.',
        ],
      },
    ],
  },
  {
    id: 'hareket-secimi',
    ad: 'Hareket seçimi ve form',
    ozet: 'Derinlik, gerilmiş konum, tempo ve hangi hareket neden',
    kaynaklar: ['kubo2019', 'maeo2021', 'maeo2023', 'plotkin2023', 'wolf2023', 'arakawa2025'],
    bolumler: [
      {
        baslik: 'Genel kurallar',
        maddeler: [
          'Hareketi tam genişlikte yap; özellikle kasın en gerildiği alt bölümü kısaltma.',
          'İnişi 2–3 sn kontrollü yap, çıkışı güçlü ama kontrollü yap. Altta seken hareket yükü tendona aktarır.',
          'Önce zayıf tarafla başla, güçlü taraf aynı tekrarı yapsın.',
          'Ağırlığı ancak form bozulmadan artır; son tekrar ilk tekrar gibi görünmeli.',
        ],
      },
      {
        baslik: 'Hangi hareket neden',
        maddeler: [
          'Squat: tam derinlik kalçayı ve iç bacağı yarım squattan çok daha fazla büyütür. Dizlerin ayak ucunu geçmesi doğaldır.',
          'Leg extension: squat ön bacağın rectus femoris başını büyütmez; bu baş için tek eklemli hareket gerekir.',
          'Leg curl: oturarak yapılanı tercih et; kalça bükülüyken arka bacak daha uzun boyda çalışır ve daha çok büyür.',
          'Hip thrust ve squat: kalçayı benzer büyütürler; squat ön ve iç bacağı da çalıştırır, ikisi birbirini tamamlar.',
          'Bulgarian split squat: kalça için ön ayağı sehpadan uzağa koy ve gövdeyi hafif öne eğ.',
          'Triceps: baş üstü uzatma, uzun başı gerilmiş konumda çalıştırdığı için pushdowndan daha etkilidir; ikisini birlikte kullan.',
          'Biceps: eğimli sehpada curl, kollar gövde gerisinde kaldığı için biceps uzun başını gerilmiş konumda yükler.',
          'Baldır: altta 1–2 sn dur; Aşil tendonunun yay gibi geri tepmesi azalır, iş kasa kalır.',
          'Romanian deadlift: kalçayı geriye iterek in, bel düz; arka bacakta gerilme hissedince dur.',
        ],
      },
    ],
  },
  {
    id: 'isinma',
    ad: 'Isınma',
    ozet: '4 dakikalık sıra ve ilk hareketin hazırlık setleri',
    kaynaklar: ['fradkin2010', 'behm2016', 'ribeiro2020'],
    bolumler: [
      {
        baslik: 'Hızlı ısınma (4 dk, aletsiz)',
        maddeler: [
          'Yürüyerek şınav: 3 tekrar. Ellerinle planka yürü, şınav in, göğsünü kaldır, geri yürü.',
          'Dönüşlü hamle: her yan 3 tekrar. Kalça öne bakarken göğsünü ön bacağına çevir.',
          'Kedi-deve: 6 tekrar. Hareket omurgadan gelsin, kolların düz kalsın.',
          'Çapraz uzanma (bird dog): her yan 5 tekrar. Kalçan yana dönmesin.',
          'Yan plank: her yan 20 saniye. Dizlerinin üstünde başla, kolay gelirse bacaklarını uzat.',
          'Programına “Hızlı ısınma 4 dk” satırını eklersen idmanda animasyonu sırayla oynar.',
          'Bu beşli, antrenör Eray Güneş’in paylaştığı ısınmadan uyarlandı.',
        ],
      },
      {
        baslik: 'Sonra hazırlık setleri',
        maddeler: [
          'Günün ilk ağır hareketini önce hafif yap: çalışma ağırlığının yarısıyla 6, sonra %80’iyle 3–6 tekrar.',
          'Bu sıra hazırlık setlerinin yerine geçmez; yalnız çok hafif tek set de yetmez.',
          'Sonraki hareketlerde aynı kas zaten ısındıysa genelde tek hafif set yeter.',
        ],
      },
      {
        baslik: 'Yapma',
        maddeler: [
          'Ağırlıktan hemen önce bir kası 60 saniye ve üstü sabit esnetme; uzun esnetmeyi idman sonuna bırak.',
          'Isınmada yorulana kadar zorlama; bitince nefesin biraz hızlanmış olsun, kolların titremesin.',
          'Tok karnına ya da reflü varken baş aşağı duruşta bekleme.',
        ],
      },
    ],
  },
  {
    id: 'kardiyo',
    ad: 'Kardiyo ve ağırlık birlikte',
    ozet: 'Yürüyüş kası yemez; sıra ve süre önemli',
    kaynaklar: ['schumann2022'],
    bolumler: [
      {
        baslik: 'Yap',
        maddeler: [
          'Kardiyoyu ağırlıktan sonra ya da ayrı bir günde yap.',
          'Yağ yakımı için en düşük çakışmalı kardiyo yürüyüştür; eğimli yürüyüş ve günde 8.000+ adım iyi bir hedeftir.',
          'Konuşabildiğin ama şarkı söyleyemediğin tempo (bölge 2) uzun süre sürdürülebilir.',
        ],
      },
      {
        baslik: 'Yapma',
        maddeler: [
          'Bacak gününden hemen önce uzun koşu ya da ağır bisiklet yapma; bacak performansını düşürür.',
          'Kalori açığını yalnız kardiyoyla büyütme; açık büyüdükçe kas kaybı riski artar.',
        ],
      },
    ],
  },
  {
    id: 'form-ipuclari',
    ad: 'Hareket ipuçları',
    ozet: 'Her harekette bakacağın tek şey',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'Bacak ve kalça',
        maddeler: [
          'Hack squat: ayağın tamamı basılı, bel pedden kopmadan inebildiğin yere kadar in.',
          'Hip thrust: üstte kalçayı sık, beli geriye kırma.',
          'Bulgarian split squat: önce zayıf taraf; dengen bozuluyorsa bir elinle direğe ya da sopaya tutun.',
          'Oturarak leg curl: kalça sabit, dönüşü kontrollü aç.',
          'Romanian deadlift: kalça geriye, ağırlık bacağa yakın; sırtın kontrolünü kaybetmeden dur.',
          'Leg press: leğen kemiği yuvarlanmadan dön.',
          'Baldır: sekmeden yüksel ve in.',
        ],
      },
      {
        baslik: 'Göğüs, sırt ve omuz',
        maddeler: [
          'Eğimli dumbbell press: bilek dirseğin üstünde kalsın.',
          'Kablo row: gövdeyi savurma.',
          'Lat pulldown: barı enseye değil göğsün üstüne çek.',
          'Omuz press: ağrısız açıklıkta çalış, bele yüklenme.',
          'Yana açış: omuzları kulaklara kaldırma, savurma.',
          'Barfiks: savrulmadan; destekliyse ilerledikçe desteği azalt.',
          'Tek kol row: kaburgaları döndürme.',
          'Face pull: hafif ağırlık, boyun serbest.',
        ],
      },
      {
        baslik: 'Karın ve kol',
        maddeler: [
          'Pallof press: gövde dönmesin, nefesi akıt.',
          'Kablo crunch: kaburgaları leğene yaklaştır, boyunla çekme.',
          'Ters crunch: savrulmadan leğeni kaldır, kontrollü in.',
          'Pushdown: dirsekler gövdeye yakın.',
          'Hammer curl: bilek düz.',
        ],
      },
      {
        baslik: 'Yerine ne koyabilirsin',
        maddeler: [
          'Tek seferde bir hareket değiştir, ilk iki denemede 2×8–12 rahat tekrarla başla ve ağırlığı sıfırdan seç.',
          'Split squatta denge zorsa destekli geri lunge.',
          'Kablo row belini yoruyorsa göğüs destekli row.',
          'Face pull yerine ters pec deck.',
          'Omuz pressinde sallanıyorsan makine press.',
        ],
      },
    ],
  },
  {
    id: 'zor-gun',
    ad: 'Kısa gün, hafif gün, dönüş',
    ozet: 'Vakit ya da güç yokken ne yapmalı',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'Kısa gün',
        maddeler: [
          'İlk dört hareketi yap, her biri 2 set, üç temiz tekrar kala bitir.',
          'Kaçan antrenmanı ertesi güne ekleme.',
          'Haftada yalnız iki günün varsa bir alt, bir üst seç; ertesi hafta öbür ikisiyle başla.',
        ],
      },
      {
        baslik: 'Hafif hafta',
        maddeler: [
          'İlk dört hareketi 1–2 set yap, üç dört tekrar kala bırak.',
          'Az uyuduysan ya da oruçluysan ağırlığı da düşür.',
        ],
      },
      {
        baslik: 'Aradan dönüş',
        maddeler: [
          'İlk bacak gününde eski ağırlığının %60–70’iyle başla.',
          'İlk hafta dört kısa antrenman yeter; form oturunca set ekle.',
        ],
      },
      {
        baslik: 'İlerleme örneği',
        maddeler: [
          '3×6–8 için 8, 7, 6 yaptıysan ağırlığı koru.',
          'İki antrenmanda 8, 8, 8 ve iki tekrar yedeğin varsa en küçük adımla artır, 6’dan başla.',
          'Form bozulunca set biter. Keskin ağrı, baş dönmesi ya da olağan dışı nefes darlığında dur.',
        ],
      },
    ],
  },
  {
    id: 'tenis',
    ad: 'Tenise başlangıç',
    ozet: 'Evde hazırlık, 12 kort çalışması ve ekipman',
    kaynaklar: [],
    bolumler: [
      {
        baslik: 'Kort yokken evde, 8–10 dakika',
        maddeler: [
          'Ayak: 2×5 hazır duruş, küçük ayrılma adımı, sağa ya da sola ilk adım, dengeye dön.',
          'Gölge vuruş: 2×6 forehand ve backhand; omuzu erken döndür, dengeli bitir.',
          'El ve omuz: 2×8 topu bırakıp yakala, 2×8 hafif lastikle dış rotasyon, 2×6 yan adım.',
        ],
      },
      {
        baslik: 'Bir kort günü, 45–60 dakika',
        maddeler: [
          '8 dk hareketli ısınma, 8 dk mini tenis, 15 dk teknik, 10 dk kısıtlı oyun, 5 dk not.',
          'Her gün tek ipucuna çalış.',
          'Karşılıklı vuruş başlamıyorsa yavaş top ya da kısa saha kullan.',
          'Aynı hafta hem servis sayısını hem salon yükünü artırma.',
        ],
      },
      {
        baslik: 'Kort çalışmaları 1–6',
        maddeler: [
          '1. Servis kutularından karşılıklı yumuşak vuruş. Ölç: beş denemede en uzun seri.',
          '2. 3×6 kolay forehand. Erken dön, topu önde karşıla. Ölç: 18 topun kaçı çapraza gitti.',
          '3. 3×6 backhand. İki eli birlikte taşı, sonra dengeye dön. Ölç: aynı sayım.',
          '4. Servis: 8 top bırakma, 2×5 yarım servis. Ölç: 10 rahat serviste kutuya giren.',
          '5. Karşılama: küçük hazırlık sıçraması ve kısa vuruş. Ölç: 10 dönüşten oyuna giren.',
          '6. 10 dk çapraz; her vuruştan sonra ortaya dön. Ölç: beş vuruşluk kaç seri.',
        ],
      },
      {
        baslik: 'Kort çalışmaları 7–12',
        maddeler: [
          '7. Servis çizgisinden 2×6 vole; büyük geri açış yok. Ölç: altı sağ, altı sol isabet.',
          '8. 10 rahat servis, ardından ilk vuruşu geniş hedefe. Ölç: ikisi birden içeride.',
          '9. Beş puan forehand, beş puan backhand ile başlat; önce iki güvenli top. Ölç: ilk iki vuruştaki basit hata.',
          '10. 7’ye tie-break. Her puandan önce nefes ve hedef. Ölç: çift hata, karşılanan servis, skor.',
          '11. 1, 4 ve 5’i aynı koşulda tekrarla. Ölç: ilk kayıtla fark.',
          '12. Bir oyununu izlet; sonraki sekiz hafta için tek odak seç.',
        ],
      },
      {
        baslik: 'Ekipman',
        maddeler: [
          'Başlangıçta kort ayakkabısı, üçlü top, iki overgrip ve su yeter.',
          'Ayakkabıda yan adımda topuk kalkmasın, önde parmaklar sıkışmasın.',
          'Raketi denemeden alma: 100–105 inç kare kafa ve 270–285 g kordajsız ağırlık denemeye iyi başlangıçtır.',
        ],
      },
    ],
  },
  {
    id: 'rekompozisyon',
    ad: 'Yağ verip kas kazanmak',
    ozet: 'Kalori açığı ne kadar olmalı, nasıl takip edilir',
    kaynaklar: ['barakat2020', 'murphy2022', 'nedeltcheva2010'],
    bolumler: [
      {
        baslik: 'Kurallar',
        maddeler: [
          'Kalori açığı günde 300–500 kcal olsun. Daha büyük açık daha hızlı kilo verdirir ama kas kazancını durdurur.',
          'Hedef: haftada vücut ağırlığının %0,5–0,7’si kadar kayıp. 80 kg için haftada 0,4–0,55 kg.',
          'Proteini yüksek tut, ağırlık antrenmanında ilerlemeye devam et, 7,5 saatten az uyuma.',
          'Ağırlıklarını koruyabiliyor ya da artırabiliyorsan kas kaybetmiyorsun demektir.',
        ],
      },
      {
        baslik: 'Takip',
        maddeler: [
          'Her sabah tuvaletten sonra, aç tartıl; tek günü değil haftalık ortalamayı karşılaştır.',
          'Haftada bir bel çevresini göbek hizasından ölç.',
          'Haftalık ortalama hedeften hızlı düşüyorsa günde 150–200 kcal ekle; iki hafta hiç düşmüyorsa 150 kcal azalt.',
          'Vücut analizi cihazları (BIA) kası sudan tahmin eder; su içimine göre oynar. Hep aynı saatte, aç ve idmandan önce ölç; tek ölçüme değil gidişe bak.',
        ],
      },
    ],
  },
  {
    id: 'uyku',
    ad: 'Uyku',
    ozet: 'Kas, yağ ve hormonlar için neden şart',
    kaynaklar: ['lamon2021', 'nedeltcheva2010'],
    bolumler: [
      {
        baslik: 'Neden önemli',
        maddeler: [
          'Tek gece uykusuzluk bile kas yapımını düşürür, stres hormonunu artırır, testosteronu düşürür.',
          'Kalori açığında az uyuyan, verdiği kilonun daha büyük kısmını kastan verir.',
        ],
      },
      {
        baslik: 'Yap',
        maddeler: [
          'Kalori açığındayken 7,5–8,5 saat hedefle.',
          'Her gün aynı saatte yat ve kalk; hafta sonu da.',
          'Son büyük öğünü yatmadan 2–3 saat önce bitir; kafeini öğleden sonra bırak.',
          'Yatak odası serin, karanlık ve sessiz olsun.',
        ],
      },
    ],
  },
  {
    id: 'nefes',
    ad: 'Diyafram ve nefes',
    ozet: 'Diyafram nasıl çalışır, ağırlıkta ve reflüde nefes',
    kaynaklar: ['hackett2013', 'eherer2012', 'illi2012', 'weitzberg2002'],
    bolumler: [
      {
        baslik: 'Diyafram nasıl çalışır',
        maddeler: [
          'Diyafram, göğüs ile karın boşluğunu ayıran kubbe şeklinde bir kastır. Nefes alırken kasılıp aşağı iner; akciğerler dolar, karın ve bel her yönden genişler.',
          'Nefes verirken gevşeyip yukarı çıkar.',
          'Yemek borusu mideye diyaframdaki bir açıklıktan geçer. Diyafram bu noktayı dışarıdan saran bir kas halkası gibi çalışır; bu yüzden diyafram nefesi mide ağzının kapanmasına yardım eder.',
          'Göğüsten, omuzları kaldırarak nefes almak diyaframı az kullanır; boyun ve omuz kaslarını yorar.',
        ],
      },
      {
        baslik: '360° diyafram nefesi',
        maddeler: [
          'Bir elini göğsüne, diğerini yan kaburgalarına koy.',
          'Burundan 4 sn al: göğüs ve omuz kalkmasın; karın, yanlar ve bel her yöne genişlesin.',
          'Dudakları büzüp 6 sn yavaşça ver; karın kendiliğinden içeri gelsin.',
          'Günde 2 kez 5 dk. Uygulamanın Nefes ekranında sayaçla yapabilirsin.',
        ],
      },
      {
        baslik: 'Ağırlık kaldırırken',
        maddeler: [
          'İnişten önce burundan nefesin yaklaşık %75’ini al ve karnı her yöne sertleştir.',
          'İnişte nefesi tut, gövde sabit kalsın; boğazı sıkıp yüzü kızartacak kadar ıkınma.',
          'Zorlanılan noktayı geçerken dudak arasından kontrollü "tıssss" diye ver.',
          'Nefesi tamamen tutmak (Valsalva) gövdeyi en iyi sabitler ama kan basıncını ve mideye binen basıncı da en çok artırır. Tansiyon, reflü ya da fıtık sorunun varsa ağır setlerde nefesi uzun tutma ve hekimine danış.',
        ],
      },
      {
        baslik: 'Reflüsü olanlar için',
        maddeler: [
          'Büyük öğünden sonra 2–3 saat ağır squat, deadlift, karın hareketi ve baş aşağı pozisyon yapma.',
          'Yatarak yapılan hareketler yerine dik ya da eğimli oturarak yapılanları seç.',
          'Düzenli diyafram nefesi çalışması reflü yakınmalarını azaltabilir.',
          'Nane, çikolata, kola, soğan, acı ve yağlı soslar sık tetikleyicilerdir.',
        ],
      },
      {
        baslik: 'Mırıldanma (humming)',
        maddeler: [
          'Ağız kapalı, burundan al; "hmmmm" diye mırıldanarak 6 sn ver.',
          'Mırıldanmak burundaki nitrik oksidi kat kat artırır; sakinleştirici bir nefes rutinidir.',
        ],
      },
    ],
  },
  {
    id: 'takviyeler',
    ad: 'Takviyeler',
    ozet: 'Kanıtı güçlü olanlar ve gereksizler',
    kaynaklar: ['ramezani2019', 'morton2018'],
    bolumler: [
      {
        baslik: 'Kanıtı güçlü',
        maddeler: [
          'Kreatin monohidrat: günde 3–5 g, saat fark etmez, her gün. Kreatinin tahlil değerini bir miktar yükseltebilir; tahlil öncesi hekimine söyle.',
          'Protein tozu: bir yiyecektir; günlük protein hedefini tamamlamak için kullanılır. Süt şikâyetin varsa izole whey laktozu çok azdır.',
          'Kafein: idmandan 30–60 dk önce; uykuyu bozmayacak saatte.',
        ],
      },
      {
        baslik: 'Eksiklik varsa',
        maddeler: [
          'D vitamini: tahlilde 30 ng/mL altındaysa hekiminin önerdiği dozda; 8–12 hafta sonra kontrol ettir.',
          'B12 ve demir: yalnız tahlilde eksiklik varsa. Gereksiz demir zararlı olabilir.',
          'Omega-3: haftada 1–2 kez yağlı balık yemiyorsan.',
        ],
      },
      {
        baslik: 'Gereksiz',
        maddeler: [
          'Glutamin: kas kütlesine ve performansa katkısı gösterilmedi.',
          'BCAA: günlük protein yeterliyse ek fayda yok.',
          '"Testosteron artırıcı" bitkisel karışımlar: sağlıklı erkekte anlamlı etkisi yok.',
        ],
      },
    ],
  },
];

export const bilgiKonusu = (id: string) => BILGI_KONULARI.find((k) => k.id === id);
export const kaynakBul = (id: string) => KAYNAKLAR.find((k) => k.id === id);
