package com.nutra.NutraLite;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller 
public class MenuControler {
    
    @GetMapping ("/")
    public String index(){
        return "index";
    }

    @GetMapping ("/page1")
    public String page1(){
        return "page1";
    }

}
