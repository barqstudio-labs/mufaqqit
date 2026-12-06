/*********************************************************************
* tafqit.js — محرّك تفقيط الأرقام العربية
* مصدره: tafqit v1.60 — Copyright (c) 2020 Mohsen Alyafei — MIT Licence
* https://github.com/MohsenAlyafei/tafqit
* هذا الملف نسخة معدّلة من المحرّك الأصلي: التغييرات موثّقة بندًا بندًا
* في NOTICE.txt المرفق. النص الكامل للترخيص في LICENSE.
**********************************************************************/
(function (root) {
  'use strict';

  var TableScales = ["", "ألف", "مليون", "مليار", "ترليون", "كوادرليون", "كوينتليون", "سكستليون"];
  var TableScalesP = ["", "آلاف", "ملايين", "مليارات"];
  var TableMale = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"];
  var TableFemale = ["", "واحدة", "اثنتان", "ثلاث", "أربع", "خمس", "ست", "سبع", "ثمان", "تسع", "عشر"];

  function tafqit(NumIn, opts) {
    NumIn = (NumIn === undefined || NumIn === null || NumIn === '') ? 0 : NumIn;
    opts = opts || {};
    var Feminine = opts.Feminine, Comma = opts.Comma, SplitHund = opts.SplitHund,
      Miah = opts.Miah, Billions = opts.Billions, TextToFollow = opts.TextToFollow,
      AG = opts.AG, Subject = opts.Subject, Legal = opts.Legal;

    if (NumIn == 0) return "صفر";

    var Triplet, Scale, ScalePos, ScalePlural, TableUnits, Table11_19, NumberInWords = "",
      IsLastEffTriplet = false, Num_99;
    var ON = "on",
      IsAG = (AG === ON),
      SpWa = " و",
      TanweenLetter = "ًا",
      Ahad = "أحد", Ehda = "إحدى",
      Taa = IsAG ? "تي" : "تا", Taan = IsAG ? "تين" : "تان",
      Aa = IsAG ? "ي" : "ا", Aan = IsAG ? "ين" : "ان",
      Ethna = IsAG ? "اثني" : "اثنا", Ethnata = IsAG ? "اثنتي" : "اثنتا",
      Ethnan = IsAG ? "اثنين" : "اثنان", Ethnatan = IsAG ? "اثنتين" : "اثنتان",
      Woon = IsAG ? "ين" : "ون";
    var IsSubject = Array.isArray(Subject) && Subject.length === 4;

    TextToFollow = TextToFollow === ON;
    if (IsSubject) TextToFollow = true;

    NumIn += "";
    NumIn = "" + NumIn.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
    Miah = (Miah === ON) ? "مئة" : "مائة";

    TableUnits = TableMale.slice();
    Table11_19 = TableMale.slice();
    Table11_19[0] = TableFemale[10];
    Table11_19[1] = Ahad;
    Table11_19[2] = Ethna;
    TableUnits[2] = Ethnan;

    NumIn = "0".repeat(NumIn.length * 2 % 3) + NumIn;

    var NumLen = NumIn.length;
    for (var digits = NumLen; digits > 0; digits -= 3) {
      Triplet = +NumIn.substr(NumLen - digits, 3);
      IsLastEffTriplet = !+NumIn.substr(NumLen - digits + 3);
      if (Triplet) {
        ScalePos = digits / 3 - 1;
        Scale = TableScales[ScalePos];
        ScalePlural = (ScalePos < 4 ? TableScalesP[ScalePos] : TableScales[ScalePos] + "ات");
        if (Billions && ScalePos === 3) { Scale = "بليون"; ScalePlural = "بلايين"; }
        NumberInWords += oneTripletToWords();
        if (!IsLastEffTriplet) NumberInWords += (Comma === ON ? "،" : "") + SpWa;
      }
    }

    var SubjectName = "";
    if (IsSubject) {
      var space = !IsLastEffTriplet ? "" : " ";
      Triplet = +(Triplet + "").slice(-2);
      SubjectName = space + Subject[0];
      if (Triplet > 10) SubjectName = space + Subject[3];
      else if (Triplet > 2) SubjectName = space + Subject[2];
      else if (Triplet > 0) SubjectName = Subject[Triplet - 1] + " " + TableUnits[Num_99];
    }
    return NumberInWords + SubjectName;

    function oneTripletToWords() {
      Num_99 = Triplet % 100;
      var Num_100 = ~~(Triplet / 100),
        Num_Unit = Num_99 % 10,
        Num_Tens = ~~(Num_99 / 10),
        Word_100 = "", Word_99 = "";

      if (Feminine === ON && !Scale) {
        TableUnits = TableFemale.slice();
        Table11_19 = TableFemale.slice();
        Table11_19[0] = TableMale[10];
        Table11_19[1] = Ehda;
        Table11_19[2] = Ethnata;
        TableUnits[2] = Ethnatan;
        if (Num_99 > 19) TableUnits[1] = Ehda;
      }

      if (Num_100) {
        if (Num_100 > 2) Word_100 = TableFemale[Num_100] + (SplitHund === ON ? " " : "") + Miah;
        else if (Num_100 === 1) Word_100 = Miah;
        else Word_100 = Miah.slice(0, -1) + ((Scale && !Num_99) || TextToFollow ? Taa : Taan);
      }

      if (Num_99 > 19) Word_99 = TableUnits[Num_Unit] + (Num_Unit ? SpWa : "") +
        (Num_Tens === 2 ? "عشر" : TableFemale[Num_Tens]) + Woon;
      else if (Num_99 > 10) Word_99 = Table11_19[Num_99 - 10] + " " + Table11_19[0];
      else if (Num_99 > 2 || !Num_99 || !IsSubject) Word_99 = TableUnits[Num_99];

      var Words999 = Word_100 + ((Num_100 && Num_99) ? SpWa : "") + Word_99;

      if (Scale) {
        var legalTxt = (Legal === ON && Num_99 < 3) ? " " + Scale : "";
        var Word_100Wa = (Num_100 ? Word_100 + legalTxt + SpWa : "") + Scale;
        if (Num_99 > 2) {
          Words999 += " " + (Num_99 > 10 ? Scale + ((IsLastEffTriplet && TextToFollow) ? "" : TanweenLetter) : ScalePlural);
        } else {
          if (!Num_99) Words999 += " " + Scale;
          else if (Num_99 === 1) Words999 = Word_100Wa;
          else Words999 = Word_100Wa + ((IsLastEffTriplet && TextToFollow) ? Aa : Aan);
        }
      }
      return Words999;
    }
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = tafqit; return; }
  root.tafqit = tafqit;
})(typeof window !== 'undefined' ? window : this);
