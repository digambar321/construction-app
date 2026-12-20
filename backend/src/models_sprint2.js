import mongoose from "mongoose";
const {Schema}=mongoose;

export const Agreement=mongoose.model("Agreement",new Schema({
  projectId:{type:String,required:true},
  companyId:{type:String,required:true},
  title:{type:String,required:true},
  agreementNumber:String,
  agreementDate:Date,
  contractValue:{type:Number,default:0},
  paymentTerms:String,
  scopeOfWork:String,
  terms:String,
  status:{type:String,enum:["DRAFT","ACTIVE","COMPLETED","CANCELLED"],default:"DRAFT"},
  clientSigned:{type:Boolean,default:false},
  contractorSigned:{type:Boolean,default:false},
  createdBy:{type:String,required:true}
},{timestamps:true}));

export const Task=mongoose.model("Task",new Schema({
  projectId:{type:String,required:true},
  companyId:{type:String,required:true},
  title:{type:String,required:true},
  description:String,
  assignedTo:{type:String},
  startDate:Date,
  dueDate:Date,
  priority:{type:String,enum:["LOW","MEDIUM","HIGH","URGENT"],default:"MEDIUM"},
  status:{type:String,enum:["TODO","IN_PROGRESS","ON_HOLD","COMPLETED"],default:"TODO"},
  progress:{type:Number,min:0,max:100,default:0},
  createdBy:{type:String,required:true}
},{timestamps:true}));

export const Document=mongoose.model("Document",new Schema({
  projectId:{type:String,required:true},
  companyId:{type:String,required:true},
  name:{type:String,required:true},
  category:{type:String,enum:["AGREEMENT","DRAWING","INVOICE","ESTIMATE","PHOTO","VIDEO","OTHER"],default:"OTHER"},
  fileUrl:String,
  storageKey:String,
  mimeType:String,
  size:Number,
  uploadedBy:{type:String,required:true}
},{timestamps:true}));
