import { IStoreValue } from "./istore_value";
import { StoreValueAddress } from "./store_value_address";
import { ArrayType } from "../../../typeSystem/array_type";

export class ArrayStoreValueRef implements IStoreValue {

  public isConst = false;

  constructor(public type: ArrayType, private values: StoreValueAddress[],
    public lines: number, public columns:number, public id:String,
    public line_address: number, public column_address?: number) { }

  get () {
    return this.values;
  }

  getIndexes (): number[] {
    return this.values.map(val => {
      if(this.type.dimensions == 1) {
        return val.line;
      } else {
        return val.line * this.lines + this.columns;
      }
    })
  }

  getRefAddress () : number {
    return 0//this.values_address;
  }

  inStore () {
    return this.id != null;
  }
}