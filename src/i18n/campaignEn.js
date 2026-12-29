/**
 * English translations for all 7 belts (worlds) and 38 campaign levels.
 * Code snippets, targets, optimalSolution.keys, and par stay identical across languages.
 */

export const WORLDS_EN = {
  white: { name: 'White Belt', subtitle: 'Basic movement' },
  yellow: { name: 'Yellow Belt', subtitle: 'Words & counts' },
  orange: { name: 'Orange Belt', subtitle: 'Line sniper' },
  green: { name: 'Green Belt', subtitle: 'Modes & surgical editing' },
  blue: { name: 'Blue Belt', subtitle: 'Operators & dot repeat' },
  purple: { name: 'Purple Belt', subtitle: 'Text Objects' },
  black: { name: 'Black Belt', subtitle: 'Visual, search & combos' },
};

export const LEVELS_EN = {
  // WORLD 1: WHITE BELT
  'w1-1-hjkl': {
    title: 'First steps with h j k l',
    brief: 'Forget arrow keys. Visit all 3 seals using only h (left), j (down), k (up), and l (right).',
    hints: [
      'j moves down one line; l moves right.',
      'Keep your fingers on the home row: h j k l.',
    ],
    explanation: 'One keystroke per step: down with j, right twice with l l, and down with j.',
  },
  'w1-2-hjkl-up-left': {
    title: 'Back to the origin',
    brief: 'Move up with k and back with h to hit the markers in order.',
    hints: ['k moves up one line; h moves left one character.'],
    explanation: 'Two moves up with k and two steps left with h.',
  },
  'w1-3-line-bounds': {
    title: 'Line boundaries: 0 ^ $',
    brief: 'Jump to the end ($), then the first non-blank character (^), and finally column zero (0).',
    hints: [
      '$ jumps to the last character of the line.',
      '^ (or _ on non-US keyboards) jumps to the first real character, skipping indentation.',
      '0 always jumps to column 0.',
    ],
    explanation: 'Three instant jumps instead of walking with h and l.',
  },
  'w1-4-doc-bounds': {
    title: 'Peak and abyss: gg and G',
    brief: 'Jump to the bottom of the file with G and return to the top with gg.',
    hints: [
      'G jumps to the last line (first non-blank character).',
      'gg jumps to the first line.',
    ],
    explanation: 'G leaps straight to the bottom; gg brings you back to line 1.',
  },
  'w1-5-white-exam': {
    title: 'White Trial: four corners',
    brief: 'Hit the bottom-right corner, then top-right, and finish at top-left.',
    hints: ['Combine G, $, gg, and 0.'],
    explanation: 'Leap across corners using boundary motions without touching hjkl.',
  },

  // WORLD 2: YELLOW BELT
  'w2-1-wb': {
    title: 'Word jumps: w and b',
    brief: 'Move to the start of each word with w and back with b. Lowercase (w, b, e = word) stops at spaces AND any punctuation (=, ", (, /, etc.).',
    hints: [
      'w jumps to the start of the next word.',
      'b moves back to the start of the previous word.',
    ],
    explanation: 'In Vim, punctuation (= and ") also counts as word stops for w/b. Up next: 2w/3b!',
  },
  'w2-2-e': {
    title: 'Word endings: e',
    brief: 'Land on the last letter of each word using e.',
    hints: ['e jumps to the end of the current or next word.'],
    explanation: 'e lands on f, then r, and 2e skips the parenthesis straight to the a in alfa.',
  },
  'w2-3-big-words': {
    title: 'BIG WORDS: W B E',
    brief: 'Uppercase (W, B, E = WORD) only stops at spaces, tabs, or newlines — it ignores all punctuation (dots, slashes, hyphens), unlike lowercase w, b, e.',
    hints: [
      'Use uppercase W to cross https://dojo.local/api/v2 in one jump.',
      'B and E work the same way backward and to the end.',
    ],
    explanation: 'Uppercase word motions clear entire URLs and flags in a fraction of the keys.',
  },
  'w2-4-counts': {
    title: 'Multipliers: 5j and 2w',
    brief: 'Never hammer j five times in a row. Put numbers before your motions.',
    hints: [
      'Press 5 then j to move down 5 lines in one shot.',
      'Toggle relative line numbers (REL) in the top bar to spot distances instantly.',
    ],
    explanation: 'Three counted combos replace 11 manual keystrokes.',
  },
  'w2-5-paragraphs-percent': {
    title: 'Blocks & brackets: } { %',
    brief: 'Hop across blocks separated by blank lines with } and {, and teleport between matching braces with %.',
    hints: [
      '} jumps to the next blank line.',
      '% finds the matching parenthesis, bracket, or brace.',
    ],
    explanation: 'Match the closing brace with %, jump to the blank line with }, step down, jump to {, and close with %.',
  },
  'w2-6-yellow-exam': {
    title: 'Yellow Trial: exact line',
    brief: 'Use <line>G to land directly on line 6, advance with W, and return to line 2.',
    hints: [
      '6G takes you straight to line 6.',
      '2G takes you back to line 2.',
    ],
    explanation: 'Line-number jumps + W are massively faster than scrolling line by line.',
  },

  // WORLD 3: ORANGE BELT
  'w3-1-f': {
    title: 'Laser sight: f<char>',
    brief: 'f<char> jumps right and lands ON the first matching <char> on the same line (unlike t<char>, which stops one column before it).',
    hints: [
      'f( lands on the opening parenthesis.',
      'Then f, lands on the comma and f) on the closing parenthesis.',
    ],
    explanation: 'Three surgical jumps cross the entire line in 6 keystrokes.',
  },
  'w3-2-t': {
    title: 'Right before: t<char>',
    brief: 't<char> jumps right on the same line and stops ONE column BEFORE <char> (ideal with operators like ct= or dt;).',
    hints: [
      't: stops right before the colon.',
      't" stops right before the next quote.',
    ],
    explanation: 'You can prepend counts to t and f too: 2t" stops right before the second quote.',
  },
  'w3-3-FT': {
    title: 'Reverse fire: F and T',
    brief: 'Uppercase F and T search LEFT: F lands ON <char>; T stops one column to its right (just before reaching it).',
    hints: [
      'F/ jumps back onto the previous slash.',
      'T: jumps back to right after the colon.',
    ],
    explanation: 'F lands on the character backward; T stops one past it; 2F: jumps to the second ":" backward.',
  },
  'w3-4-semicolon-comma': {
    title: 'Repeat shot: ; and ,',
    brief: 'After f/t/F/T, press ; to repeat in the same direction and , to reverse it.',
    hints: [
      'Start with f, to jump to the first comma.',
      'Then ; jumps to the next comma and , reverses back.',
    ],
    explanation: 'One target search + ; and , gives you total control over delimiters.',
  },
  'w3-5-orange-exam': {
    title: 'Orange Trial: JSON arguments',
    brief: 'Drop to the ports array line and sweep through the values with f, ; and F.',
    hints: [
      'Go down with 2j or j j.',
      'Use f, and ; to hop straight between commas.',
    ],
    explanation: 'Combining exact vertical counts with horizontal sniper motions.',
  },

  // WORLD 4: GREEN BELT
  'w4-1-ia': {
    title: 'Insert before & after: i and a',
    brief: 'Fix the typo and add the trailing semicolon. Remember to press Esc when done.',
    hints: [
      'Move onto l in "hla" and press i to insert before it.',
      'Then jump to the end ($) and press a to append after the last character.',
    ],
    explanation: 'i inserts before the cursor; a appends after the cursor.',
  },
  'w4-2-IA': {
    title: 'Insert at extremes: I and A',
    brief: 'Add "export " at the start and ";" at the end without walking across the line.',
    hints: [
      'I jumps to the first non-blank character and enters INSERT.',
      'A jumps to the end of the line and enters INSERT.',
    ],
    explanation: 'I and A save you from pressing ^ or $ before editing.',
  },
  'w4-3-oO': {
    title: 'Open new lines: o and O',
    brief: 'Add a comment line above with O and a new indented line below with o.',
    hints: [
      'O opens a new line ABOVE and enters INSERT.',
      'o opens a new line BELOW keeping indentation.',
    ],
    explanation: 'O and o open lines directly without needing A + Enter.',
  },
  'w4-4-xr': {
    title: 'Quick surgery: x and r',
    brief: 'Stay in NORMAL mode: delete the extra letter with x and fix the digit with r.',
    hints: [
      'x deletes the character under the cursor.',
      'r<char> replaces a single character and keeps you in NORMAL.',
    ],
    explanation: 'x removes the extra t, f0 flies to the zero, and r3 swaps it without entering INSERT.',
  },
  'w4-5-J-tilde': {
    title: 'Join & flip case: J and ~',
    brief: 'Join both lines with J and capitalize the first letter of "dojo" with ~.',
    hints: [
      'J joins the current line with the next using a space.',
      '~ toggles uppercase/lowercase under the cursor.',
    ],
    explanation: 'J joins the lines and parks the cursor on the space; l + ~ capitalizes d.',
  },
  'w4-6-green-exam': {
    title: 'Green Trial: patch the script',
    brief: 'Add ":" at the end of the if line and change port 81 to 80.',
    hints: ['Combine A, j, $, and r.'],
    explanation: 'A appends the colon, j drops down, $ jumps to the end, and r0 swaps the digit.',
  },

  // WORLD 5: BLUE BELT
  'w5-1-dw': {
    title: 'Operator + motion: dw and db',
    brief: 'Remove the extra words "viejo " and "muy " using dw.',
    hints: [
      'dw deletes from the cursor to the start of the next word.',
      '2dw deletes two words at once.',
    ],
    explanation: 'Operator d + motion w deletes an entire word in 2 keys; fm flies right to the next one.',
  },
  'w5-2-dd-yy-p': {
    title: 'Cut, copy & paste: dd yy p',
    brief: 'Move the "paso 2" line right below "paso 1" using dd and p.',
    hints: [
      'dd deletes the line and puts it into the register.',
      'p pastes the line BELOW the current line.',
    ],
    explanation: 'The classic ddp combo swaps two adjacent lines instantly.',
  },
  'w5-3-cw-C-D': {
    title: 'Change & chop: cw, C and D',
    brief: 'Replace "old" with "new" using cw (notice it keeps the space!) and delete the comment with D.',
    hints: [
      'cw deletes the word and drops straight into INSERT.',
      'D equals d$ (delete to end of line).',
    ],
    explanation: 'cw respects the trailing space and D wipes everything to the end of the line.',
  },
  'w5-4-df-dt-ct': {
    title: 'Operator + Sniper: dt and ct',
    brief: 'Rename "largoNombre" to "id" using ct= and delete the extra addition up to the semicolon.',
    hints: [
      'ct= changes up to (not including) "=" and enters INSERT.',
      'dt; deletes up to (not including) ";".',
    ],
    explanation: 'Pairing operators with f/t lets you edit exact spans without counting letters.',
  },
  'w5-5-dot-repeat': {
    title: 'The magic dot: .',
    brief: 'Remove "// TODO " from all three lines by editing once and repeating with .',
    hints: [
      'On the first line, use d2w.',
      'Then step down with j and hit . on each line — 1 single key!',
    ],
    explanation: 'The dot (.) repeats your last change. It is Vim’s #1 superpower.',
  },
  'w5-6-blue-exam': {
    title: 'Blue Trial: delete & duplicate',
    brief: 'Delete the obsolete error line and duplicate the info line directly below.',
    hints: ['dd deletes a line; yy yanks it and p pastes below.'],
    explanation: 'Five keystrokes to restructure whole lines without mouse or selection.',
  },

  // WORLD 6: PURPLE BELT
  'w6-1-diw-ciw': {
    title: 'Inner word: diw and ciw',
    brief: 'In Text Objects, i (inner) targets only the inside and a (around) includes surrounding delimiters/space. Change "antiguo" with ciw and delete "tmp" with diw from any letter inside the word.',
    hints: [
      'diw = delete inner word (works from any letter inside the word).',
      'ciw = change inner word.',
    ],
    explanation: 'Text objects work regardless of where your cursor sits inside the word.',
  },
  'w6-2-quotes': {
    title: 'Inside & around quotes: ci" and da"',
    brief: 'Replace the first quoted key with "urushi" using ci", even from column 0.',
    hints: [
      'Vim automatically jumps forward to the next quote pair on the line if you are outside it.',
      'ci" clears inside "..." and enters INSERT.',
    ],
    explanation: 'Even from column 0, ci" leaps into the first quotes and replaces their contents.',
  },
  'w6-3-parens-brackets': {
    title: 'Parens & brackets: ci( and da[',
    brief: 'Change the call arguments to "x" with ci( and delete the whole bracket group with da[.',
    hints: [
      'ci( operates inside (...).',
      'da[ deletes both the contents and the [ ] brackets themselves.',
    ],
    explanation: 'i = inner (contents only), a = around (includes the delimiters).',
  },
  'w6-4-braces': {
    title: 'Multiline braces: di{ and ci{',
    brief: 'Replace the ENTIRE object body with " ok: 1" using one ci{, then join the closing brace with J.',
    hints: [
      'di{ / ci{ understand nested braces across multiple lines.',
      'Press Esc then J to join the closing brace onto the same line.',
    ],
    explanation: 'ci{ collapses a multiline block at once, and J pulls the closing brace up with a clean space.',
  },
  'w6-5-tags': {
    title: 'Purple Trial: HTML tags (cit)',
    brief: 'Change the text inside <span> to "PAR!" using cit.',
    hints: ['cit = change inner tag. Works inside any HTML element.'],
    explanation: 'A single cit targets everything between <span> and </span>.',
  },

  // WORLD 7: BLACK BELT
  'w7-1-visual': {
    title: 'Visual mode: v and operators',
    brief: 'Press v to enter Visual mode, extend the selection with t;, and delete with d.',
    hints: [
      'v starts character-wise selection.',
      'While selecting, any motion (w, e, $, %, t) expands the range.',
    ],
    explanation: 'Visual mode lets you preview the exact range before confirming with d, c, or y.',
  },
  'w7-2-visual-line-indent': {
    title: 'Visual Line + indent: V and >',
    brief: 'Both lines under the if need indentation. Select them with Vj and press >.',
    hints: [
      'V selects the entire line.',
      '> indents selected lines; < dedents.',
    ],
    explanation: 'Three keystrokes to indent entire blocks of code.',
  },
  'w7-3-search': {
    title: 'Searching code: / and n',
    brief: 'Search for "KEY" with /KEY<Enter>, then jump to the second match with n.',
    hints: [
      '/KEY + Enter jumps to the first match.',
      'n jumps to the next match; N jumps back.',
    ],
    explanation: 'Search with / and n flies across huge files instantaneously.',
  },
  'w7-4-star-dot': {
    title: 'Master combo: * + cw + n + .',
    brief: 'Rename both occurrences of "foo" to "bar" using *, cw, n, and .',
    hints: [
      'Press * on foo to save it as your search and jump to the next match.',
      'Run cwbar<Esc>, then n and . to rename the rest.',
    ],
    explanation: 'The classic Vim veteran pattern: * → cw → n → . → n → .',
  },
  'w7-5-black-exam': {
    title: 'Black Belt Exam',
    brief: 'Change both "dev" strings to "pro" with ci" and dot repeat, then update the port to 4173.',
    hints: [
      'Use ci" on the first line for "pro".',
      'Move down with j, repeat with ., step down again, and finish with bct;4173<Esc>.',
    ],
    explanation: 'Grandmaster! Text objects, magic dot repeat, and crisp motions with zero wasted keys.',
  },
};
