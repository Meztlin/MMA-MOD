// Careers and college courses. Pay is yearly take-home at the first rung; each rung up pays more.
// needs: degree (any one of these course ids), diploma, license, clean (no criminal record), or a minimum stat.
// hard: how much tougher the interview is. part: can be done from 15 and alongside studying.
OL.jobs = {
  papers: { titles: ['Newspaper Launcher', 'Senior Launcher', 'Head of Launching'], pay: 2600, part: true },
  cafe: { titles: ['Café Helper', 'Foam Technician', 'Weekend Café Boss'], pay: 4200, part: true },
  dogs: { titles: ['Dog Walker', 'Multi-Dog Walker', 'Leash Strategist'], pay: 3600, part: true },
  cleaner: { titles: ['Cleaner', 'Lead Cleaner', 'Site Supervisor', 'Head of Shine'], pay: 17000 },
  warehouse: { titles: ['Box Mover', 'Forklift Driver', 'Shift Lead', 'Warehouse Manager'], pay: 19000, needs: { fitness: 25 } },
  farm: { titles: ['Farmhand', 'Tractor Whisperer', 'Herd Manager', 'Farm Manager'], pay: 18000, needs: { fitness: 30 } },
  shop: { titles: ['Shop Assistant', 'Floor Lead', 'Store Manager', 'Regional Manager'], pay: 19000 },
  post: { titles: ['Postal Worker', 'Route Expert', 'Depot Lead', 'Postmaster'], pay: 22000, needs: { diploma: true } },
  bus: { titles: ['Bus Driver', 'Night Bus Driver', 'Route Controller', 'Head of Buses'], pay: 24000, needs: { license: true } },
  chef: { titles: ['Kitchen Porter', 'Line Cook', 'Sous Chef', 'Head Chef'], pay: 20000, hard: 5 },
  hair: { titles: ['Salon Trainee', 'Stylist', 'Senior Stylist', 'Salon Owner'], pay: 19000, needs: { looks: 30 } },
  builder: { titles: ['Labourer', 'Bricklayer', 'Site Foreperson', 'Master Builder'], pay: 25000, needs: { fitness: 40 } },
  cabin: { titles: ['Cabin Crew', 'Senior Crew', 'Purser', 'Head of Cabin'], pay: 26000, needs: { diploma: true, looks: 40 }, hard: 5 },
  homes: { titles: ['Lettings Agent', 'Estate Agent', 'Senior Agent', 'Agency Director'], pay: 27000, needs: { diploma: true, license: true }, hard: 5 },
  fire: { titles: ['Firefighter', 'Engine Driver', 'Crew Commander', 'Fire Chief'], pay: 32000, needs: { diploma: true, fitness: 60 }, hard: 10 },
  police: { titles: ['Constable', 'Sergeant', 'Inspector', 'Chief Constable'], pay: 33000, needs: { diploma: true, fitness: 50, clean: true }, hard: 10 },
  teacher: { titles: ['Teacher', 'Head of Year', 'Deputy Head', 'Headteacher'], pay: 32000, needs: { degree: ['education', 'arts', 'science'], clean: true }, hard: 5 },
  news: { titles: ['Junior Reporter', 'Reporter', 'Features Editor', 'Editor-in-Chief'], pay: 28000, needs: { degree: ['arts', 'politics'] }, hard: 10 },
  museum: { titles: ['Gallery Guard', 'Archivist', 'Curator', 'Museum Director'], pay: 27000, needs: { degree: ['arts', 'science'] }, hard: 5 },
  money: { titles: ['Junior Accountant', 'Accountant', 'Finance Manager', 'Finance Director'], pay: 38000, needs: { degree: ['business'] }, hard: 10 },
  code: { titles: ['Junior Developer', 'Developer', 'Lead Developer', 'Chief Technology Officer'], pay: 42000, needs: { degree: ['computing', 'engineering'] }, hard: 15 },
  engineer: { titles: ['Graduate Engineer', 'Engineer', 'Principal Engineer', 'Chief Engineer'], pay: 41000, needs: { degree: ['engineering'] }, hard: 15 },
  lab: { titles: ['Lab Assistant', 'Researcher', 'Senior Scientist', 'Head of Research'], pay: 36000, needs: { degree: ['science', 'medicine'], smarts: 60 }, hard: 15 },
  law: { titles: ['Trainee Lawyer', 'Lawyer', 'Partner', 'Judge'], pay: 48000, needs: { degree: ['law'], clean: true }, hard: 20 },
  vet: { titles: ['Trainee Vet', 'Vet', 'Senior Vet', 'Practice Owner'], pay: 42000, needs: { degree: ['medicine'] }, hard: 15 },
  doctor: { titles: ['Junior Doctor', 'Doctor', 'Consultant', 'Chief of Medicine'], pay: 55000, needs: { degree: ['medicine'], smarts: 65 }, hard: 20 },
};
OL.rungs = [1, 1.35, 1.8, 2.5];

// grade: the final school grade needed (0 to 100). fee: per year.
OL.courses = {
  arts: { name: 'Arts and Literature', years: 3, fee: 6000, grade: 40 },
  education: { name: 'Education', years: 3, fee: 5000, grade: 45 },
  politics: { name: 'Politics', years: 3, fee: 7000, grade: 50 },
  business: { name: 'Business', years: 3, fee: 8000, grade: 50 },
  science: { name: 'Science', years: 4, fee: 8000, grade: 60 },
  computing: { name: 'Computing', years: 3, fee: 8000, grade: 60 },
  engineering: { name: 'Engineering', years: 4, fee: 9000, grade: 65 },
  law: { name: 'Law', years: 5, fee: 10000, grade: 72 },
  medicine: { name: 'Medicine', years: 6, fee: 11000, grade: 80 },
};
