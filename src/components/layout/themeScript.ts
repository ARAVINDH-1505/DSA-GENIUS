import { STORAGE_KEY } from "@/storage/schema";

/**
 * A tiny script that runs before the page is painted.
 * It reads the saved theme and motion settings, so the page does not flash the wrong theme.
 * It must stay small and must never throw.
 */
export const themeScript = `(function(){try{
var s={};var raw=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
if(raw){var d=JSON.parse(raw);s=(d&&d.settings)||{};}
var t=s.theme||"system";
var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
var c=document.documentElement.classList;
if(dark){c.add("dark");}else{c.remove("dark");}
if(s.motion==="reduced"){c.add("motion-reduced");}
if(s.motion==="full"){c.add("motion-full");}
}catch(e){}})();`;
