import { reveal } from './reveal'
import { split } from './split'
import { proximity } from './proximity'
import { fill } from './fill'

export function registerDirectives(app) {
  app.directive('reveal', reveal)
  app.directive('split', split)
  app.directive('proximity', proximity)
  app.directive('fill', fill)
}

export { reveal, split, proximity, fill }
