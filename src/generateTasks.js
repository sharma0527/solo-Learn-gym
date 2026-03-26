export function generateTasks(user) {
  const { gender, weight } = user;

  let tasks = [];

  if (gender === "Male") {
    tasks = [
      { name: "Pushups", target: weight < 60 ? 10 : 20, completed: 0 },
      { name: "Squats", target: 20, completed: 0 },
      { name: "Running", target: "2km", completed: 0 },
      { name: "Study", target: "2hr", completed: 0 }
    ];
  } else {
    tasks = [
      { name: "Yoga", target: "30min", completed: 0 },
      { name: "Walking", target: "3km", completed: 0 },
      { name: "Light Workout", target: 15, completed: 0 },
      { name: "Study", target: "2hr", completed: 0 }
    ];
  }

  return tasks;
}
