import {Router} from "express"; import {auth} from "../middleware.js"; import {Agreement} from "../models_s2.js";
const r=Router();r.use(auth);
r.get("/",async(req,res)=>{const q={companyId:req.user.companyId};if(req.query.projectId)q.projectId=req.query.projectId;res.json(await Agreement.find(q).populate("projectId","name").sort({createdAt:-1}))});
r.post("/",async(req,res)=>res.status(201).json(await Agreement.create({...req.body,companyId:req.user.companyId,createdBy:req.user._id})));
r.put("/:id",async(req,res)=>res.json(await Agreement.findOneAndUpdate({_id:req.params.id,companyId:req.user.companyId},req.body,{new:true,runValidators:true})));
r.delete("/:id",async(req,res)=>{await Agreement.deleteOne({_id:req.params.id,companyId:req.user.companyId});res.json({ok:true})});
export default r;
