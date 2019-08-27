import { StoreObjectArray } from "./storeObjectArray";
import { ArrayStoreValueRef } from "./value/array_store_value_ref";
import { Location } from "../../memory/location";
import { IStoreValue } from "./value/istore_value";

export class StoreObjectArrayRef extends StoreObjectArray {

  private refObj: String;
  private indexes: number[];
  private line_address: number;
  private column_address?: number;
  private source_matrix: boolean;

  constructor(stoValue: ArrayStoreValueRef, line_address:number, column_address:number, source_matrix:boolean) {
    super(stoValue.type, line_address, column_address, stoValue.getRefAddress(), false);
    this.refObj = stoValue.id;
    this.indexes = stoValue.getIndexes();
    this.line_address = stoValue.line_address;
    this.column_address = stoValue.column_address;
    this.source_matrix = source_matrix;
  }

  get isRef () {
    return true;
  }

  getRefObj (): String {
    return this.refObj;
  }

  updateValues (values: IStoreValue[]) {
    if(this.indexes.length !== values.length) {
      throw new Error("!!!Internal Error: updating ref array with a different number of values in relation to addresses");
    }
    const addresses = Location.find(this.locAddress)!.value as number[];
    this.indexes.forEach(i => {
      Location.updateAddress(addresses[i], values[i].get());
    })
  }

  sourceIsMatrix () {
    return this.source_matrix;
  }

  destroy () {
    return false;
  }
}