import type { sheets_v4 } from 'googleapis';
export const orderHeaders = ['Order ID','Created UTC','Name','Email','Phone','Address','Region','Product','Quantity','Monthly rental','Refundable deposit','Delivery','Initial total','Payment','Owner emailed','Customer emailed'];
export function sheetLayout(sheetId: number): sheets_v4.Schema$Request[] {
 const range = {sheetId,startRowIndex:0,startColumnIndex:0,endColumnIndex:16};
 const dataRange = {sheetId,startRowIndex:1,startColumnIndex:0,endColumnIndex:16};
 const teal = {red:0.067,green:0.25,blue:0.23};
 const widths = [220,175,185,245,140,320,190,220,95,155,175,145,165,170,145,150];
 return [
  {updateSheetProperties:{properties:{sheetId,gridProperties:{frozenRowCount:1,frozenColumnCount:1,hideGridlines:true}},fields:'gridProperties.frozenRowCount,gridProperties.frozenColumnCount,gridProperties.hideGridlines'}},
  {repeatCell:{range,cell:{userEnteredFormat:{textFormat:{fontFamily:'Arial',fontSize:10},verticalAlignment:'MIDDLE',wrapStrategy:'WRAP'}},fields:'userEnteredFormat'}},
  {repeatCell:{range:{...range,endRowIndex:1},cell:{userEnteredFormat:{backgroundColor:teal,textFormat:{bold:true,foregroundColor:{red:1,green:1,blue:1},fontSize:10,fontFamily:'Arial'},verticalAlignment:'MIDDLE',wrapStrategy:'WRAP'}},fields:'userEnteredFormat'}},
  {updateDimensionProperties:{range:{sheetId,dimension:'ROWS',startIndex:0,endIndex:1},properties:{pixelSize:48},fields:'pixelSize'}},
  {updateDimensionProperties:{range:{sheetId,dimension:'ROWS',startIndex:1},properties:{pixelSize:44},fields:'pixelSize'}},
  ...widths.map((pixelSize,index)=>({updateDimensionProperties:{range:{sheetId,dimension:'COLUMNS',startIndex:index,endIndex:index+1},properties:{pixelSize},fields:'pixelSize'}})),
  {repeatCell:{range:{sheetId,startRowIndex:1,startColumnIndex:9,endColumnIndex:13},cell:{userEnteredFormat:{numberFormat:{type:'NUMBER',pattern:'"NPR "#,##0'},horizontalAlignment:'RIGHT'}},fields:'userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment'}},
  {repeatCell:{range:{sheetId,startRowIndex:1,startColumnIndex:12,endColumnIndex:13},cell:{userEnteredFormat:{backgroundColor:{red:0.89,green:0.95,blue:0.92},textFormat:{bold:true,foregroundColor:teal}}},fields:'userEnteredFormat.backgroundColor,userEnteredFormat.textFormat'}},
  ...[
   {value:'sent',color:{red:0.87,green:0.95,blue:0.89},text:{red:0.1,green:0.38,blue:0.22}},
   {value:'pending',color:{red:1,green:0.96,blue:0.82},text:{red:0.5,green:0.34,blue:0.04}},
   {value:'failed',color:{red:0.99,green:0.88,blue:0.87},text:{red:0.65,green:0.16,blue:0.13}},
  ].map(({value,color,text})=>({addConditionalFormatRule:{rule:{ranges:[{...dataRange,startColumnIndex:14}],booleanRule:{condition:{type:'TEXT_EQ',values:[{userEnteredValue:value}]},format:{backgroundColor:color,textFormat:{foregroundColor:text,bold:true}}}},index:0}})),
  ...[
   {value:'sent',color:{red:0.87,green:0.95,blue:0.89},text:{red:0.1,green:0.38,blue:0.22}},
   {value:'pending',color:{red:1,green:0.96,blue:0.82},text:{red:0.5,green:0.34,blue:0.04}},
   {value:'failed',color:{red:0.99,green:0.88,blue:0.87},text:{red:0.65,green:0.16,blue:0.13}},
  ].map(({value,color,text})=>({addConditionalFormatRule:{rule:{ranges:[{...dataRange,startColumnIndex:15}],booleanRule:{condition:{type:'TEXT_EQ',values:[{userEnteredValue:value}]},format:{backgroundColor:color,textFormat:{foregroundColor:text,bold:true}}}},index:0}})),
  {setBasicFilter:{filter:{range}}},
 ];
}
