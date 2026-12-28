import { register } from './registry.js';
import numbers from './templates/numbers.js';
import arithmetic from './templates/arithmetic.js';
import patterns from './templates/patterns.js';
import shapes from './templates/shapes.js';
import spatial from './templates/spatial.js';
import logic from './templates/logic.js';
import counting from './templates/counting.js';
import measure from './templates/measure.js';
import stories from './templates/stories.js';
import puzzles from './templates/puzzles.js';

register([...numbers, ...arithmetic, ...patterns, ...shapes, ...spatial, ...logic, ...counting, ...measure, ...stories, ...puzzles]);

export * from './registry.js';
export * from './topics.js';
