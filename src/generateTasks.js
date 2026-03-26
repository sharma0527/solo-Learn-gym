export function generateTasks(user) {
  const { gender, weight, height, age } = user;
  const hM = height / 100;
  const bmi = weight / (hM * hM);
  const ageFactor = age < 25 ? 1.2 : age < 40 ? 1.0 : 0.8;
  const weightFactor = weight > 80 ? 1.3 : weight > 60 ? 1.1 : 0.9;
  
  let tasks = [];

  if (gender === "Male") {
    tasks = [
      { id: 'pushups', title: 'PUSHUPS', desc: `Complete ${Math.round(20 * ageFactor * weightFactor)} pushups`, icon: 'fitness_center', target: Math.round(20 * ageFactor * weightFactor), unit: 'reps', xp: 25, coins: 10, stat: 'str', current: 0, done: false },
      { id: 'squats', title: 'SQUATS', desc: `Complete ${Math.round(30 * ageFactor)} squats`, icon: 'directions_walk', target: Math.round(30 * ageFactor), unit: 'reps', xp: 25, coins: 10, stat: 'str', current: 0, done: false },
      { id: 'running', title: 'RUNNING', desc: `Run ${bmi > 25 ? 1.5 : 3} kilometers`, icon: 'directions_run', target: bmi > 25 ? 1.5 : 3, unit: 'km', xp: 30, coins: 15, stat: 'agi', current: 0, done: false },
      { id: 'study', title: 'STUDY', desc: 'Study for 2 hours', icon: 'menu_book', target: 2, unit: 'hrs', xp: 30, coins: 15, stat: 'int', current: 0, done: false }
    ];
  } else {
    tasks = [
      { id: 'pushups', title: 'PUSHUPS', desc: `Complete ${Math.round(10 * ageFactor * weightFactor)} pushups`, icon: 'fitness_center', target: Math.round(10 * ageFactor * weightFactor), unit: 'reps', xp: 25, coins: 10, stat: 'str', current: 0, done: false },
      { id: 'yoga', title: 'YOGA', desc: '30 minutes of Yoga', icon: 'self_improvement', target: 30, unit: 'min', xp: 25, coins: 10, stat: 'discipline', current: 0, done: false },
      { id: 'walking', title: 'WALKING', desc: `Walk ${bmi > 25 ? 4 : 2} kilometers`, icon: 'directions_run', target: bmi > 25 ? 4 : 2, unit: 'km', xp: 20, coins: 10, stat: 'agi', current: 0, done: false },
      { id: 'study', title: 'STUDY', desc: 'Study for 2 hours', icon: 'menu_book', target: 2, unit: 'hrs', xp: 30, coins: 15, stat: 'int', current: 0, done: false }
    ];
  }

  // Consistent additions
  tasks.push({ id: 'water', title: 'HYDRATION', desc: 'Drink 8 glasses of water', icon: 'water_drop', target: 8, unit: 'glasses', xp: 15, coins: 5, stat: 'vit', current: 0, done: false });
  tasks.push({ id: 'meditation', title: 'MEDITATION', desc: 'Meditate for 15 minutes', icon: 'self_improvement', target: 15, unit: 'min', xp: 20, coins: 10, stat: 'discipline', current: 0, done: false });

  return tasks;
}

export function generateDietPlan(user) {
  const { gender, weight, height, age } = user;
  const h = parseFloat(height);
  const w = parseFloat(weight);
  const a = parseFloat(age);
  
  // BMR Calculation (Mifflin-St Jeor)
  let bmr = (10 * w) + (6.25 * h) - (5 * a);
  bmr = gender === "Male" ? bmr + 5 : bmr - 161;
  
  const maintenance = Math.round(bmr * 1.375); // Moderate activity
  const hM = h / 100;
  const bmi = w / (hM * hM);
  
  let goal = "Maintain";
  if (bmi > 25) goal = "Weight Loss";
  if (bmi < 18.5) goal = "Bulking";

  const plans = {
    "Weight Loss": {
      calories: maintenance - 500,
      protein: Math.round(w * 2),
      meals: [
        "Breakfast: Egg whites x4 + 1/2 cup Oatmeal",
        "Lunch: Grilled Chicken Breast (150g) + Steamed Broccoli",
        "Snack: Greek Yogurt + Handful of nuts",
        "Dinner: Grilled Fish + Large Green Salad"
      ]
    },
    "Bulking": {
      calories: maintenance + 500,
      protein: Math.round(w * 2.2),
      meals: [
        "Breakfast: Whole Eggs x3 + Oatmeal + Banana",
        "Lunch: Lean Beef (200g) + Brown Rice (1 cup) + Veggies",
        "Snack: Protein Shake + Rice Cakes + Nut Butter",
        "Dinner: Salmon or Steak + Sweet Potato + Asparagus"
      ]
    },
    "Maintain": {
      calories: maintenance,
      protein: Math.round(w * 1.8),
      meals: [
        "Breakfast: Scrambled Eggs x2 + Whole Grain Toast",
        "Lunch: Turkey Wrap with lots of Veggies + Fruit",
        "Snack: Cottage Cheese + Berries",
        "Dinner: Chicken/Tofu Stir Fry + Jasmine Rice"
      ]
    }
  };

  return { goal, ...plans[goal], bmi: bmi.toFixed(1) };
}
