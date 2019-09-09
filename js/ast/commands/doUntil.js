import { While } from './while';

export class DoUntil extends While {

  constructor(condition, commandBlock) {
    super(condition, commandBlock);
  }

  get testFirst () {
    return false;
  }
  
}