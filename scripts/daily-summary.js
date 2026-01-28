#!/usr/bin/env node
/**
 * DAILY PROGRESS SUMMARIZER
 * Generates a summary of work completed while owner was asleep
 * 
 * Run this at the start of owner's day to show what got done
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, parse } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const PROGRESS_FILE = join(WORKSPACE, 'PROGRESS.md');

function getYesterdayDate() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

function parseProgressFile(content) {
  const lines = content.split('\n');
  const completed = [];
  const inProgress = [];
  const pending = [];
  let currentSection = 'pending';
  
  for (const line of lines) {
    if (line.includes('### Completed') || line.includes('[x]') || line.includes('✓')) {
      currentSection = 'completed';
    } else if (line.includes('### In Progress') || line.includes('[ ]') || line.includes('○')) {
      currentSection = 'inProgress';
    } else if (line.match(/^\s*[-*]\s*\[\s*x\s*\]/)) {
      completed.push(line.replace(/^\s*[-*]\s*\[\s*x\s*\]\s*/, '').trim());
    } else if (line.match(/^\s*[-*]\s*\[\s\]\s*/)) {
      pending.push(line.replace(/^\s*[-*]\s*\[\s\]\s*/, '').trim());
    } else if (line.match(/^\s*[-*]\s*→\s*/)) {
      inProgress.push(line.replace(/^\s*[-*]\s*→\s*/, '').trim());
    }
  }
  
  return { completed, inProgress, pending };
}

function generateSummary() {
  const date = getYesterdayDate();
  console.log(`\n🌅 DAILY PROGRESS REPORT - ${date}\n`);
  console.log('='.repeat(50));
  
  if (!existsSync(PROGRESS_FILE)) {
    console.log('No progress file found.');
    return;
  }
  
  const content = readFileSync(PROGRESS_FILE, 'utf-8');
  const { completed, inProgress, pending } = parseProgressFile(content);
  
  if (completed.length > 0) {
    console.log('\n✅ COMPLETED WHILE YOU SLEPT:\n');
    completed.forEach((item, i) => console.log(`  ${i + 1}. ${item}`));
  }
  
  if (inProgress.length > 0) {
    console.log('\n🔄 STILL WORKING ON:\n');
    inProgress.forEach((item, i) => console.log(`  ${i + 1}. ${item}`));
  }
  
  if (pending.length > 0) {
    console.log('\n📋 ON THE BACKLOG:\n');
    pending.forEach((item, i) => console.log(`  ${i + 1}. ${item}`));
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(`\n💪 I'm here to help. What would you like me to do next?\n`);
}

generateSummary();
