import '@fontsource/anton/400.css';
import '@fontsource-variable/caveat/wght.css';
import '@fontsource-variable/manrope/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/swarm.css';
import './sections/hero.css';
import './styles/section.css';
import './sections/projects.css';
import './sections/about.css';
import './sections/experience.css';
import './sections/contact.css';
import './sections/bar.css';
import './style.js';

import { bar } from './motion/bar.js';
import { swarm } from './motion/swarm.js';
import { interface_ } from './motion/interface.js';

interface_();
swarm(bar());
