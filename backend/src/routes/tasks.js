import {Router} from "express"; import {auth} from "../middleware.js"; import {Task} from "../models_s2.js";
const r=Router(); r.use(auth);
r.get("/",async(req,res)=>{const q={companyId:req.user.companyId};if(req.query.projectId)q.projectId=req.query.projectId;res.json(await Task.find(q).populate("assignedTo","name email role").sort({createdAt:-1}))});
r.post("/",async(req,res)=>res.status(201).json(await Task.create({...req.body,companyId:req.user.companyId,createdBy:req.user._id})));
r.put("/:id",async(req,res)=>res.json(await Task.findOneAndUpdate({_id:req.params.id,companyId:req.user.companyId},req.body,{new:true,runValidators:true}).populate("assignedTo","name email role")));
r.delete("/:id",async(req,res)=>{await Task.deleteOne({_id:req.params.id,companyId:req.user.companyId});res.json({ok:true})});
export default r;
