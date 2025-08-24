var express = require("express");

var bodyParser = require("body-parser");
var expressSanitizer = require("express-sanitizer")
var methodOverride = require("method-override");
var session = require('express-session');

var mongoose = require("mongoose");

var passport = require("passport");

var LocalStrategy = require("passport-local");

var passportLocalMongoose = require("passport-local-mongoose");

var app = express();

var User = require("./models/user")




app.use(session({
	secret: 'secret',
	resave: true,
	saveUninitialized: true
}));
var jsonParser = bodyParser.json()

// create application/x-www-form-urlencoded parser
var urlencodedParser = bodyParser.urlencoded({ extended: false })



app.set("view engine", "ejs");

mongoose.connect("mongodb://username:password@10a.mongo.evennode.com:27017,10b.mongo.evennode.com:27017/f0a03ddc81807c2bfa85212aa379dc16?replicaSet=us-10", {useNewUrlParser:true});

var recipeSchema = new mongoose.Schema({title:String, image:String, ingredients:String, instructions:String, cookingTime:Number, author:String})

var recipe = mongoose.model("Recipe", recipeSchema);

var userSchema = new mongoose.Schema({username:String, password:String})

var user = mongoose.model("user", userSchema);



var directory = "/";


app.get(directory + "register", function(req,res){
       if (!req.session.loggedin) {
res.render("register", { username:req.session.username, host: "http://"+req.headers.host, directory:directory });}
else
{
          res.redirect("./")
}
})


app.get(directory +"login", function(req,res){
      if (!req.session.loggedin) {
res.render("login", { username:req.session.username, host: "http://"+req.headers.host, directory:directory });
}
else
{
          res.redirect("./")
}
})


app.get(directory +"logout", function(req,res){
    if (req.session.loggedin) {
                req.session.loggedin = false;
				req.session.username = null;
				res.redirect("./");
    }
})

























app.get(directory, function(req,res){

recipe.find({},function(err,recipes)
{
    if (err)
    {
                       res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory,message:"Error occured and could not retrieve data! <a href='javascript:history.back()'>Go Back</a>"})
    }
    else
    {
        
                    res.render("list",{recipes: recipes, username: req.session.username, host: "http://"+req.headers.host, directory:directory})
        
    }
    
    
}).sort({'_id': -1})

    

})





app.get(directory+"contact/", function(req,res){

 res.render("contact",{username: req.session.username, host: "http://"+req.headers.host, directory:directory})

})



app.get(directory +"show/:id", function(req,res){

recipe.findById(req.params.id, function (err, foundRec) {
    if (err) { 
                              res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:err})
 
        
    }
    else { 
        res.render('show', { recipe: foundRec, username: req.session.username, host: "http://"+req.headers.host, directory:directory});
    }

})

})



app.get(directory +"delete/:id", function(req,res){
  
  
  
  recipe.remove({ _id: req.params.id }, function(err) {
    if (!err) {
            res.redirect(directory);
    }
    else {
            res.redirect(directory);
    }
});
   
    


})


app.post(directory +"login",urlencodedParser, function(req,res){
const username = req.body.username
const password  = req.body.password
var newUser = user({
        username:  username,
        password: password
})
    
    
    

user.findOne({'username': req.body.username, 'password': req.body.password}, function(err, record)
{
    
    if (record === null)
    {
                      res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:"Your user/password pair is wrong! <a href='javascript:history.back()'>Go Back</a>"})
    }
    else
    {
        
    if (err)
    {
    }
    else
    {
            if (!req.session.loggedin) {
                req.session.loggedin = true;
				req.session.username = username;
                res.redirect("./")
            }   
    }
    }
         
    
    
    
})





})


app.post(directory +"register", urlencodedParser, function(req,res){


const username = req.body.username
const password  = req.body.password
   var newUser = user({
        username:  username,
        password: password
    })
    
    

 newUser.save(function(err,record){
	           

        if (err)
        {
            res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory,message:"Error happened in your user registration! <a href='javascript:history.back()'>Go Back</a>"})
        }
        else
        {
                        res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:"Thank you "+username+"!<br>You are registered with id:" + record._id + "<br><a href='" + directory + "'>Home</a>"})

        }
        
    } );
    
    
    
    
      
    
    
    
    
 
})
 




app.get(directory + "addnew", function(req,res){
    if (req.session.loggedin) {
                    res.render("addnewrecipe", { username:req.session.username, host: "http://"+req.headers.host, directory:directory})
    }
    else
    {
           res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:"You have to be logged-in to add new recipe! <a href='" + directory + "login'>Login Now!</a>"})

    }
})

app.post(directory +"addnew", urlencodedParser, function(req,res){


   

   var newRecipe = recipe({
        title:req.body.title,
        image:req.body.image,
        ingredients:req.body.ingredients,
        instructions:req.body.instructions,
        cookingTime: req.body.time,
        author: req.session.username
    })
    
    newRecipe.save(function(err,record){
        
  
        if (err)
        {
  
                   res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:"error happened in adding new recipe."})
        }
        else
        {
           // console.log("new record added into database with id:" + record._id);
           res.render('message', {username:req.session.username, host: "http://"+req.headers.host, directory:directory, message:"new recipe was added into database with id:" + record._id + "<br><a href='" + directory + "'>Home</a>"})
        }
        
    })
    
})





app.listen(process.env.PORT, "0.0.0.0", function () {
    console.log("RecipeApp Server has started");
});