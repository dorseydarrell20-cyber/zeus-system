import db from '../src/lib/db.js';

const seedData = [
  // Revenue Rail Tasks
  {
    title: 'Implement Stripe subscription webhook',
    description: 'Set up webhook handler for Stripe subscription events',
    priority: 0,
    rail: 'Revenue',
    definition_of_done: 'Webhook receives events, validates signature, processes subscription changes',
    next_action: 'Create webhook endpoint handler',
    timebox_minutes: 60,
    status: 'To Do',
    tags: JSON.stringify(['payments', 'backend']),
  },
  {
    title: 'Create pricing page',
    description: 'Design and implement pricing comparison page',
    priority: 1,
    rail: 'Revenue',
    definition_of_done: 'Pricing page live with all tiers, monthly/annual toggle, feature comparison',
    next_action: 'Design pricing cards mockup',
    timebox_minutes: 120,
    status: 'Backlog',
  },
  
  // Systems Rail Tasks
  {
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment',
    priority: 0,
    rail: 'Systems',
    definition_of_done: 'Code pushes trigger tests, successful builds deploy to staging',
    next_action: 'Create GitHub Actions workflow file',
    timebox_minutes: 60,
    status: 'In Progress',
    tags: JSON.stringify(['devops', 'automation']),
  },
  {
    title: 'Add error monitoring with Sentry',
    description: 'Integrate Sentry for frontend and backend error tracking',
    priority: 1,
    rail: 'Systems',
    definition_of_done: 'Errors are captured, grouped, and alerts configured for critical issues',
    next_action: 'Create Sentry account and get API keys',
    timebox_minutes: 30,
    status: 'Backlog',
  },
  {
    title: 'Database backup automation',
    description: 'Set up automated daily database backups',
    priority: 2,
    rail: 'Systems',
    definition_of_done: 'Daily backups stored, 7-day retention, restore tested',
    next_action: 'Write backup script',
    timebox_minutes: 60,
    status: 'To Do',
  },
  
  // Music Rail Tasks
  {
    title: 'Build playlist generator',
    description: 'Create algorithm to generate playlists based on mood/genre',
    priority: 1,
    rail: 'Music',
    definition_of_done: 'Generator produces coherent playlists with track variety',
    next_action: 'Research recommendation algorithms',
    timebox_minutes: 120,
    status: 'In Progress',
  },
  {
    title: 'Add audio visualization',
    description: 'Implement Web Audio API visualizations for player',
    priority: 3,
    rail: 'Music',
    definition_of_done: 'Visualizer responds to audio in real-time',
    next_action: 'Research Web Audio API visualizer examples',
    timebox_minutes: 60,
    status: 'Backlog',
  },
  
  // Personal Rail Tasks
  {
    title: 'Set up home gym routine',
    description: 'Create weekly workout schedule for home gym',
    priority: 2,
    rail: 'Personal',
    definition_of_done: 'Weekly schedule defined, exercises documented, progress tracked',
    next_action: 'List available equipment',
    timebox_minutes: 30,
    status: 'To Do',
  },
  {
    title: 'Read "Atomic Habits"',
    description: 'Complete reading habit-building book',
    priority: 3,
    rail: 'Personal',
    definition_of_done: 'Book finished, key takeaways documented, action plan created',
    next_action: 'Start reading chapter 1',
    timebox_minutes: 30,
    status: 'Done',
  },
];

// Insert tasks
const insertTask = db.prepare(`
  INSERT INTO tasks (title, description, priority, rail, definition_of_done, next_action, timebox_minutes, status, tags)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertActivity = db.prepare(`
  INSERT INTO activity (task_id, action, summary, artifacts)
  VALUES (?, ?, ?, ?)
`);

// Clear existing data
db.prepare('DELETE FROM activity').run();
db.prepare('DELETE FROM tasks').run();

const insertMany = db.transaction((tasks) => {
  for (const task of tasks) {
    const result = insertTask.run(
      task.title,
      task.description,
      task.priority,
      task.rail,
      task.definition_of_done,
      task.next_action,
      task.timebox_minutes,
      task.status,
      task.tags
    );
    
    // Add activity for completed tasks
    if (task.status === 'Done') {
      insertActivity.run(
        result.lastInsertRowid,
        'completed',
        `Completed: ${task.title}`,
        JSON.stringify({
          pr: null,
          commit: 'abc1234',
          files: ['src/app/page.tsx', 'src/components/TaskCard.tsx']
        })
      );
    }
    
    // Add activity for in-progress tasks
    if (task.status === 'In Progress') {
      insertActivity.run(
        result.lastInsertRowid,
        'started',
        `Started working on: ${task.title}`,
        null
      );
    }
    
    // Add creation activity
    insertActivity.run(
      result.lastInsertRowid,
      'created',
      `Created task: ${task.title}`,
      null
    );
  }
});

insertMany(seedData);

console.log(`Seeded ${seedData.length} tasks with activity logs!`);
