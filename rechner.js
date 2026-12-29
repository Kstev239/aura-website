// Calorie calculator of the calculator pages. Computes the same as the app
// (lib/support/helper/calorie_caluclation.dart in the app repo): basal
// metabolic rate by Mifflin-St Jeor, times the activity level, plus or minus
// the weight change per week (7700 kcal per kg), never below the minimum
// intake. Everything stays in the browser, nothing is sent anywhere.
(function () {
  var form = document.getElementById('calc');
  if (!form) return;

  var lang = document.documentElement.lang === 'de' ? 'de' : 'en';
  var T = {
    de: {
      locale: 'de-DE',
      perWeek: 'pro Woche',
      lose: function (r) { return 'zum Abnehmen mit ' + r + ' pro Woche'; },
      gain: function (r) { return 'zum Zunehmen mit ' + r + ' pro Woche'; },
      maintain: 'um dein Gewicht zu halten',
      deficit: 'Defizit',
      surplus: 'Überschuss',
      minimum: function (m, r) {
        return 'Für dieses Tempo läge dein Ziel unter ' + m + ' kcal. Weniger solltest du ohne ärztliche Begleitung nicht essen, deshalb zeigen wir ' + m + ' kcal. Damit nimmst du etwa ' + r + ' pro Woche ab, wähle am besten ein langsameres Tempo.';
      },
      noRoom: function (m) {
        return 'Dein Verbrauch liegt nah an ' + m + ' kcal, weniger solltest du ohne ärztliche Begleitung nicht essen. Ein Defizit schaffst du hier am besten mit mehr Bewegung, etwa Spaziergängen oder Krafttraining.';
      }
    },
    en: {
      locale: 'en-US',
      perWeek: 'per week',
      lose: function (r) { return 'to lose ' + r + ' per week'; },
      gain: function (r) { return 'to gain ' + r + ' per week'; },
      maintain: 'to maintain your weight',
      deficit: 'Deficit',
      surplus: 'Surplus',
      minimum: function (m, r) {
        return 'At this pace your goal would be below ' + m + ' kcal. You shouldn\'t eat less than that without medical supervision, so we show ' + m + ' kcal. That makes about ' + r + ' per week, better pick a slower pace.';
      },
      noRoom: function (m) {
        return 'Your expenditure is close to ' + m + ' kcal, and you shouldn\'t eat less than that without medical supervision. Here a deficit is best reached by moving more, like walks or strength training.';
      }
    }
  }[lang];

  var KCAL_PER_KG = 7700;
  var LB = 0.45359237;
  var nf = new Intl.NumberFormat(T.locale, { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat(T.locale, { maximumFractionDigits: 2 });
  var $ = function (id) { return document.getElementById(id); };
  var rateTouched = false;

  function value(name) {
    var el = form.elements[name];
    if (!el) return null;
    return el.value;
  }

  function number(name) {
    var raw = value(name);
    if (raw == null || raw === '') return null;
    var n = parseFloat(String(raw).replace(',', '.'));
    return isFinite(n) ? n : null;
  }

  function imperial() {
    return value('units') === 'imperial';
  }

  function weightKg() {
    var w = number('weight');
    if (w == null) return null;
    return imperial() ? w * LB : w;
  }

  function heightCm() {
    if (imperial()) {
      var ft = number('feet');
      var inch = number('inches') || 0;
      if (ft == null) return null;
      return (ft * 12 + inch) * 2.54;
    }
    return number('height');
  }

  function formatRate(kgPerWeek) {
    if (imperial()) return nf2.format(Math.round(kgPerWeek / LB * 4) / 4) + ' lb';
    return nf2.format(Math.round(kgPerWeek * 20) / 20) + ' kg';
  }

  // Default pace: 0.5 % of the body weight, rounded to 0.25 kg, 0.25–0.75 kg
  // (recommendedWeightChangeRate in the app). Picked once per weight change
  // until the user chooses a pace.
  function suggestRate(weight) {
    if (rateTouched || weight == null) return;
    var kg = Math.min(0.75, Math.max(0.25, Math.round(weight * 0.005 / 0.25) * 0.25));
    var radios = form.querySelectorAll('input[name="rate"]:not(:disabled)');
    var best = null;
    radios.forEach(function (r) {
      var v = parseFloat(r.dataset.kg);
      if (best == null || Math.abs(v - kg) < Math.abs(parseFloat(best.dataset.kg) - kg)) best = r;
    });
    if (best) best.checked = true;
  }

  function update() {
    var sex = value('sex');
    var age = number('age');
    var height = heightCm();
    var weight = weightKg();
    var pal = parseFloat(value('activity'));
    var goal = value('goal');

    $('rate-field').hidden = goal === 'maintain';
    suggestRate(weight);

    var valid = sex && age >= 18 && age <= 100 && height >= 120 && height <= 230 &&
      weight >= 35 && weight <= 300 && pal > 0 && goal;
    $('result-empty').hidden = !!valid;
    $('result').hidden = !valid;
    if (!valid) return;

    var constant = sex === 'male' ? 5 : sex === 'female' ? -161 : -78;
    var minimum = sex === 'male' ? 1500 : 1200;
    var bmr = 10 * weight + 6.25 * height - 5 * age + constant;
    var tdee = bmr * pal;
    var checked = form.querySelector('input[name="rate"]:checked:not(:disabled)');
    var rate = goal === 'maintain' || !checked ? 0 : parseFloat(checked.dataset.kg);
    var change = (goal === 'lose' ? -1 : 1) * rate * KCAL_PER_KG / 7;
    var target = tdee + change;
    var clamped = target < minimum;
    if (clamped) target = minimum;

    $('r-target').textContent = nf.format(Math.round(target / 10) * 10);
    $('r-goal').textContent = goal === 'maintain' ? T.maintain :
      goal === 'lose' ? T.lose(formatRate(rate)) : T.gain(formatRate(rate));
    $('r-bmr').textContent = nf.format(Math.round(bmr)) + ' kcal';
    $('r-activity').textContent = '+ ' + nf.format(Math.round(tdee - bmr)) + ' kcal';
    $('r-tdee').textContent = nf.format(Math.round(tdee)) + ' kcal';
    var diff = target - tdee;
    $('r-change-row').hidden = goal === 'maintain';
    $('r-change-label').textContent = diff < 0 ? T.deficit : T.surplus;
    $('r-change').textContent = (diff < 0 ? '− ' : '+ ') + nf.format(Math.abs(Math.round(diff))) + ' kcal';
    var protein = weight * 1.6;
    $('r-protein').textContent = nf.format(Math.round(protein)) + ' g';
    var warn = $('r-minimum');
    warn.hidden = !clamped;
    if (clamped) {
      var realRate = Math.max(0, (tdee - minimum) * 7 / KCAL_PER_KG);
      warn.textContent = realRate < 0.1 ? T.noRoom(nf.format(minimum)) : T.minimum(nf.format(minimum), formatRate(realRate));
    }
  }

  function setUnits() {
    var imp = imperial();
    document.querySelectorAll('[data-units]').forEach(function (el) {
      el.hidden = el.dataset.units !== (imp ? 'imperial' : 'metric');
      el.querySelectorAll('input').forEach(function (input) {
        input.disabled = el.hidden;
      });
    });
    update();
  }

  form.addEventListener('input', function (e) {
    if (e.target.name === 'rate') rateTouched = true;
    if (e.target.name === 'units') {
      // Keep what was entered, in the other unit; the pace is suggested again
      rateTouched = false;
      var imp = imperial();
      var w = number('weight');
      if (w != null) form.elements.weight.value = Math.round(imp ? w / LB : w * LB);
      if (imp && number('height') != null) {
        var totalIn = Math.round(number('height') / 2.54);
        form.elements.feet.value = Math.floor(totalIn / 12);
        form.elements.inches.value = totalIn % 12;
      } else if (!imp && number('feet') != null) {
        form.elements.height.value = Math.round(((number('feet') * 12) + (number('inches') || 0)) * 2.54);
      }
      setUnits();
      return;
    }
    update();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    update();
    var result = $('result');
    if (!result.hidden) result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  setUnits();
})();
