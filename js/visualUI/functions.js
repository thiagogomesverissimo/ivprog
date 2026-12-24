// iVProg - www.usp.br/line/ivprog
// LInE - Free Education, Private Data

import { parserCodeVisual as textParser } from './../util/parseFromVisual.js'; //N Gleyce: it allows import IVPH file with comments (//)
import { parserCodeVisual as modelParser } from './../util/codeParser.js'; //N Gleyce: 

import { Types } from './types';
import * as Models from './ivprog_elements';
import { LocalizedStrings } from './../services/localizedStringsService';
import * as GlobalsManagement from './globals';
import * as VariablesManagement from './variables';
import * as CommandsManagement from './commands';
import * as CodeManagement from './code_generator';
import * as VariableValueMenu from './commands/variable_value_menu';
import { DOMConsole } from './../io/domConsole';
import { IVProgProcessor } from './../processor/ivprogProcessor';
import WatchJS from 'melanke-watchjs';
import { SemanticAnalyser } from '../processor/semantic/semanticAnalyser';
import { IVProgAssessment } from '../assessment/ivprogAssessment';
import * as AlgorithmManagement from './algorithm';
import * as Utils from './utils';
import { registerUserEvent, ActionTypes } from "./../services/userLog";
import VersionInfo from './../../.ima_version.json';
import PackageInfo from './../../package.json';
import * as TextEditor from "./text_editor";
import { isValidIdentifier } from "./../util/utils";
import { Modes } from '../processor/modes';

import * as LanguageService from '../services/languageService.js'; // to use: var locStr = LanguageService.getCurrentLangFuncs().main_function; //leo

const URLHELP = 'https://www.usp.br/line/ivprog/manual_pt/index.html'; // to be used in 'initVisualUI()' to link help button ('?') with iVProg help site

var counter_new_functions = 0;
var counter_new_parameters = 0;
var ivprog_version = PackageInfo.version; // release, e.g. 4.4.4
var ivprog_build = VersionInfo.version; // build date

const globalChangeListeners = [];
const functionsChangeListeners = [];
let proc = null;
let domConsole = null;
let _testCases = [];
let isRunning = false;
window.studentGrade = null;
window.LocalizedStrings = LocalizedStrings;
const program = new Models.Program();

window.system_functions = [];
// Adding math functions:
window.system_functions.push(new Models.SystemFunction('$sin', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$cos', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$tan', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$sqrt', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$pow', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true), new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$log', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$abs', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$negate', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$invert', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$max', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$min', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
window.system_functions.push(new Models.SystemFunction('$rand', Types.REAL, 0, [],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.math));
// Adding text functions:
window.system_functions.push(new Models.SystemFunction('$substring', Types.TEXT, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true),
  new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true),new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.text));
window.system_functions.push(new Models.SystemFunction('$length', Types.INTEGER, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.text));
window.system_functions.push(new Models.SystemFunction('$uppercase', Types.TEXT, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.text));
window.system_functions.push(new Models.SystemFunction('$lowercase', Types.TEXT, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.text));
window.system_functions.push(new Models.SystemFunction('$charAt', Types.CHAR, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true), new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.text));
// Adding arrangement functions:
window.system_functions.push(new Models.SystemFunction('$numElements', Types.INTEGER, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.variable_and_function, null, null, null, true, 1)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.arrangement));
window.system_functions.push(new Models.SystemFunction('$matrixLines', Types.INTEGER, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.variable_and_function, null, null, null, true, 2)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.arrangement));
window.system_functions.push(new Models.SystemFunction('$matrixColumns', Types.INTEGER, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.variable_and_function, null, null, null, true, 2)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.arrangement));
// Adding conversion functions:
window.system_functions.push(new Models.SystemFunction('$isReal', Types.BOOLEAN, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$isInt', Types.BOOLEAN, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$isBool', Types.BOOLEAN, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$castReal', Types.REAL, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$castInt', Types.INTEGER, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$castBool', Types.BOOLEAN, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$castString', Types.TEXT, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));
window.system_functions.push(new Models.SystemFunction('$castChar', Types.CHAR, 0, [new Models.VariableValueMenu(VariableValueMenu.VAR_OR_VALUE_TYPES.all, null, null, null, true)],
  null, Models.SYSTEM_FUNCTIONS_CATEGORIES.conversion));

console.log('       ___           ___                    ________          \n      /   /         /   /                  /   ____/  \n     /   /         /   /                  /   /        \n    /   /         /   /  ______    ___   /   /__         \n   /   /         /   /  /      \\  /  /  /   ___/      \n  /   /______   /   /  /   /\\   \\/  /  /   /      \n /          /  /   /  /   /  \\     /  /   /____     \n/__________/  /___/  /___/    \\___/  /________/       \n\n Laboratório de Informática na Educação\n http://line.ime.usp.br');

const mainFunction = new Models.Function(LocalizedStrings.getUI("start"), Types.VOID, 0, [], true, false);
mainFunction.function_comment = new Models.Comment(LocalizedStrings.getUI('text_comment_main'));
program.addFunction(mainFunction);

window.program_obj = program;

window.generator = CodeManagement.generate;
window.runCodeAssessment = runCodeAssessment;
window.renderAlgorithm = AlgorithmManagement.renderAlgorithm;
window.insertContext = false;
window.watchW = WatchJS;

WatchJS.watch(window.program_obj.globals, function () {
  if (window.insertContext) {
    setTimeout(function() {
      AlgorithmManagement.renderAlgorithm();
      globalChangeListeners.forEach(x => x());
    }, 300);
    window.insertContext = false;
  } else {
    AlgorithmManagement.renderAlgorithm();
    globalChangeListeners.forEach(x => x());
    }
  }, 1);

WatchJS.watch(window.program_obj.functions, function(){
  if (window.insertContext) {
    setTimeout(function(){
      AlgorithmManagement.renderAlgorithm();
      functionsChangeListeners.forEach( x => x());
    }, 300);
    window.insertContext = false;
  } else {
    AlgorithmManagement.renderAlgorithm();
    functionsChangeListeners.forEach( x => x());
    }
  }, 1);

function addFunctionHandler () {
  if (window.program_obj.functions) {
    var in_use = false;
    do {
      in_use = false;
      var temp_name = LocalizedStrings.getUI('new_function') + '_' + counter_new_functions;
      window.program_obj.functions.forEach(function(el) {
        if (temp_name == el.name) {
          in_use = true;
          }
        })
      if (in_use)
        counter_new_functions++;
      } while (in_use);
    }
  const new_function = new Models.Function(LocalizedStrings.getUI("new_function") + "_" + counter_new_functions, Types.VOID, 0, [], false, false, [], new Models.Comment(LocalizedStrings.getUI('text_comment_start')));
  program.addFunction(new_function);
  counter_new_functions ++;

  window.insertContext = true;
  registerUserEvent(new_function.name, ActionTypes.INSERT_FUNCTION);

  // var newe = renderFunction(new_function);
  renderFunction(new_function);
  /* newe.css('display', 'none'); newe.fadeIn(); */
  }

function addParameter (function_obj, function_container/*, is_from_click = false*/) {
  if (function_obj.parameters_list == null) {
    function_obj.parameters_list = [];
    }

  if (function_obj.parameters_list) {
    var in_use = false;
    do {
      in_use = false;
      var temp_name = LocalizedStrings.getUI('new_parameter') + '_' + counter_new_parameters;
      function_obj.parameters_list.forEach(function(el) {
        if (temp_name == el.name) {
          in_use = true;
          }
        })
    if (in_use)
      counter_new_parameters++;
    } while (in_use);
    }

  const new_parameter = new Models.Variable(Types.INTEGER, LocalizedStrings.getUI("new_parameter") + "_" + counter_new_parameters);
  function_obj.parameters_list.push(new_parameter);
  counter_new_parameters ++;
  registerUserEvent(function_obj.name, ActionTypes.INSERT_FUNCTION_PARAM, new_parameter.name, Types.INTEGER, 0);
  //var newe = renderParameter(function_obj, new_parameter, function_container);
  renderParameter(function_obj, new_parameter, function_container);
  // if (is_from_click) {
  //   newe.css('display', 'none');
  //   newe.fadeIn();
  //   }
  }

function updateReturnType (function_obj, new_type, new_dimensions = 0) {
  registerUserEvent(function_obj.name, ActionTypes.CHANGE_FUNCTION_RETURN, new_type, new_dimensions);
  function_obj.return_type = new_type;
  function_obj.return_dimensions = new_dimensions;
  }

function removeFunction (function_obj) {
  var index = program.functions.indexOf(function_obj);
  if (index > -1) {
    registerUserEvent(function_obj.name, ActionTypes.REMOVE_FUNCTION);
    program.functions.splice(index, 1);
    }
  }

function minimizeFunction (function_obj) {
  function_obj.is_hidden = !function_obj.is_hidden;
  }

function addHandlers (function_obj, function_container) {
  function_container.find('.ui.dropdown.function_return').dropdown({
    onChange: function(value, text, $selectedItem) {
      if ($selectedItem.data('dimensions')) {
        updateReturnType(function_obj, Types[$selectedItem.data('type')], $selectedItem.data('dimensions'));
      } else {
        updateReturnType(function_obj, Types[$selectedItem.data('type')]);
        }
      },
    selectOnKeydown: false
    });

  function_container.find( ".name_function_updated" ).on('click', function(e){
    enableNameFunctionUpdate(function_obj, function_container);
    });

  function_container.find( ".add_parameter_button" ).on('click', function(e){
    window.insertContext = true;
    addParameter(function_obj, function_container, true);
    });

  function_container.find('.menu_commands').dropdown({ on: 'hover' });

  function_container.find('.menu_commands a').on('click', function(evt){
    if (function_obj.commands == null || function_obj.commands.length == 0) {
      function_obj.commands = [];
      var new_cmd = CommandsManagement.genericCreateCommand($(this).data('command'));
      function_obj.commands.push(new_cmd);
      CommandsManagement.renderCommand(new_cmd, function_container.find('.commands_list_div'), 3, function_obj);
      registerUserEvent(function_obj.name, ActionTypes.INSERT_COMMAND, $(this).data('command'), '/', 0);
    } else {
      CommandsManagement.createFloatingCommand(function_obj, function_container, $(this).data('command'), evt);
      }
    });

  function_container.find('.add_var_button_function').on('click', function(e){
    window.insertContext = true;
    VariablesManagement.addVariable(function_obj, function_container, true);
    });

  function_container.find('.remove_function_button').on('click', function(e){
    removeFunction(function_obj);
    function_container.fadeOut();
    });

  function_container.find('.minimize_function_button').on('click', function(e){
    minimizeFunction(function_obj);
    if (function_obj.is_hidden) {
      function_container.find(".add_var_button_function").toggle();
      function_container.find(".inline_add_command").toggle();
      function_container.find(".function_area").slideToggle();
    } else {
      function_container.find(".function_area").slideToggle(function(){
        function_container.find(".add_var_button_function").toggle();
        function_container.find(".inline_add_command").toggle();
        });
      }
    });
  }

// This function print the type that must be returned by the function.
// It also create the "menu" item of type 'select' (to be filled).
function renderFunctionReturn (function_obj, function_element) {
  var ret = '<div class="ui dropdown function_return">';
    if (function_obj.return_dimensions == 1) {
      ret += '<div class="text">'+ LocalizedStrings.getUI("vector") +': '+ LocalizedStrings.getUI(`type_${function_obj.return_type.toLowerCase()}`);
      ret += ' [ ] </div>';
    } else if (function_obj.return_dimensions == 2) {
      ret += '<div class="text">'+ LocalizedStrings.getUI("matrix") +': '+ LocalizedStrings.getUI(`type_${function_obj.return_type.toLowerCase()}`);
      ret += ' [ ] [ ] </div>';
    } else {
      ret += '<div class="text">'+LocalizedStrings.getUI(`type_${function_obj.return_type.toLowerCase()}`)+'</div>';
      }
    ret += '<div class="menu">';
    for (var tm in Types) {
      ret += '<div class="item ' + (function_obj.return_type == tm.toLowerCase() && function_obj.return_dimensions < 1 ? ' selected ' : '') + '" data-type="'+tm+'" >'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
      }
    ret += '<div class="item ' + (function_obj.return_dimensions == 1 ? ' selected ' : '') + '">'
      + '<i class="dropdown icon"></i>' + LocalizedStrings.getUI('vector')
      +  '<div class="menu">';
    for (var tm in Types) {
      if (tm == Types.VOID.toUpperCase()) {
        continue;
        }
      ret += '<div class="item ' + (function_obj.return_type == tm.toLowerCase() &&  function_obj.return_dimensions == 1 ? ' selected ' : '') + '" data-text="'+ LocalizedStrings.getUI('vector')+':'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+' [ ] " data-type="'+tm+'" data-dimensions="1"> '+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
      }
    ret += '</div></div>';
    ret += '<div class="item ' + (function_obj.return_dimensions == 2 ? ' selected ' : '') + '">'
      + '<i class="dropdown icon"></i>' + LocalizedStrings.getUI('matrix')
      +  '<div class="menu">';
    for (var tm in Types) {
      if (tm == Types.VOID.toUpperCase()) {
        continue;
        }
      ret += '<div class="item ' + (function_obj.return_type == tm.toLowerCase() &&  function_obj.return_dimensions == 2 ? ' selected ' : '') + '" data-text="'+ LocalizedStrings.getUI('matrix')+':'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+' [ ] " data-type="'+tm+'" data-dimensions="2"> '+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
      }
    ret += '</div></div>';
    ret += '</div></div>';
    ret = $(ret);

    function_element.find('.function_return').append(ret);
  }

var cont = 0;

export function renderFunction (function_obj) {
  var appender = '<div class="ui secondary segment function_div list-group-item function_cont_'+cont+'">';
  if (function_obj.function_comment) {
    //appender += renderComment(function_obj.function_comment, sequence, true, -1);
    }

  appender += '<span class="glyphicon glyphicon-move move_function" aria-hidden="true"><i class="icon sort alternate vertical"></i></span>';
  appender += (function_obj.is_main ? '<div class="div_start_minimize_v"> </div>' : '<button class="ui icon button large remove_function_button"><i class="red icon times"></i></button>')
    + '<button class="ui icon button tiny minimize_function_button"><i class="icon window minimize"></i></button>';
  appender += '<div class="function_signature_div">'+LocalizedStrings.getUI("function")+' ';
  if (function_obj.is_main) {
    appender += '<div class="function_name_div">  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ' + LocalizedStrings.getUI('type_void') + ' &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span class="span_name_function" >'+function_obj.name+'</span> </div> '
        + ' <span class="parethesis_function">( </span> <div class="ui large labels parameters_list">';
  } else {
    appender += '<div class="ui function_return"></div>';
    appender += '<div class="function_name_div function_name_div_updated"><span class="span_name_function name_function_updated">'+function_obj.name+'</span> </div> '
        + ' <span class="parethesis_function"> ( </span> <i class="ui icon plus square outline add_parameter_button"></i> <div class="ui large labels parameters_list container_parameters_list">';
    }
  appender += '</div> <span class="parethesis_function"> ) </span> </div>'
    + (function_obj.is_hidden ? ' <div class="function_area" style="display: none;"> ' : ' <div class="function_area"> ');
  appender += '<div class="ui add_var_context add_var_button_function" style="float: left;">             <div class="ui icon button purple"> ';
  appender += '<i class="icons"><i class="icon superscript" style="margin-top: -2px;margin-bottom: 2px;margin-left: 1px;margin-right: 1px;"></i><i class="corner add icon inverted" style="font-size: 9px;padding-top: 6px;padding-left: 9px;"></i></i>';
  appender += '</div></div>';
  appender += '<div class="ui top attached segment variables_list_div"></div>';
  appender += '<div class="ui bottom attached segment commands_list_div commands_cont_'+cont+'">'
        + '<div class="ui rail" style="width: 35px; margin-left: -36px;"><div class="ui sticky sticky_cont_'+cont+'" style="top: 50px !important;">';
  appender += '<div class="ui icon button dropdown menu_commands orange" > '
            + '<i class="icons"><i class="icon code" style="margin-top: -1px;margin-bottom: 1px;margin-right: 0px;"></i><i class="corner add icon inverted" style="font-size: 9px;padding-top: 6px;padding-left: 9px;"></i></i>'
            + '<div class="menu"> ';
  appender += '<a class="item" data-command="'+Models.COMMAND_TYPES.reader+'"><i class="download icon"></i> ' +LocalizedStrings.getUI('text_read_var')+ '</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.writer+'"><i class="upload icon"></i> '+LocalizedStrings.getUI('text_write_var')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.comment+'"><i class="quote left icon"></i> '+LocalizedStrings.getUI('text_comment')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.attribution+'"><i class="arrow left icon"></i> '+LocalizedStrings.getUI('text_attribution')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.functioncall+'"><i class="hand point right icon"></i> '+LocalizedStrings.getUI('text_functioncall')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.iftrue+'" ><i class="random icon"></i> '+LocalizedStrings.getUI('text_iftrue')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.repeatNtimes+'"><i class="sync icon"></i> '+LocalizedStrings.getUI('text_repeatNtimes')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.whiletrue+'"><i class="sync icon"></i> '+LocalizedStrings.getUI('text_whiletrue')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.dowhiletrue+'"><i class="sync icon"></i> '+LocalizedStrings.getUI('text_dowhiletrue')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.switch+'"><i class="list icon"></i> '+LocalizedStrings.getUI('text_switch')+'</a>'
        + '<a class="item" data-command="'+Models.COMMAND_TYPES.return+'"><i class="reply icon"></i> '+LocalizedStrings.getUI('text_btn_return')+'</a>'
        + '</div></div>';

  appender += '</div></div>' + '</div>';
  appender += '</div></div>';
  appender = $(appender);

  $('.all_functions').append(appender);

  appender.data('fun', function_obj);
  appender.find('.commands_list_div').data('fun', function_obj);

  renderFunctionReturn(function_obj, appender);

  addHandlers(function_obj, appender);

  // Rendering parameters:
  for (var j = 0; j < function_obj.parameters_list.length; j++) {
    renderParameter(function_obj, function_obj.parameters_list[j], appender);
    }

  // Rendering variables:
  for (var j = 0; j < function_obj.variables_list.length; j++) {
    VariablesManagement.renderVariable(appender, function_obj.variables_list[j], function_obj);
    }
  // Rendering commands:
  for (var j = 0; j < function_obj.commands.length; j++) {
    CommandsManagement.renderCommand(function_obj.commands[j], $(appender.find('.commands_list_div')[0]), 3, function_obj);
    }

  appender.find('.minimize_function_button').popup({
    content : LocalizedStrings.getUI("tooltip_hide_function"),
    delay: { show: 750, hide: 0 }
    });

  appender.find('.move_function').popup({
    content : LocalizedStrings.getUI("btn_drag_and_drop_function"),
    delay: { show: 1000, hide: 0 }
    });

  appender.find('.remove_function_button').popup({
    content : LocalizedStrings.getUI("btn_delete_function"),
    delay: { show: 750, hide: 0 }
    });

  appender.find('.add_var_button_function').popup({
    content : LocalizedStrings.getUI("btn_add_var"),
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="attribution"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_attribution"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="functioncall"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_call_function"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="iftrue"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_if_else"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="comment"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_comments"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="reader"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_read"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="writer"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_write"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="repeatNtimes"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_repeat_n_times"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="whiletrue"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_repeat_whiletrue"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="dowhiletrue"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_repeat_dowhiletrue"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="switch"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_repeat_switch"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  appender.find('a[data-command="return"]').popup({
    content : LocalizedStrings.getUI("tooltip_menu_repeat_return"),
    position: 'right center',
    delay: { show: 750, hide: 0 }
    });

  var function_index = program.functions.indexOf(function_obj);

  Sortable.create(appender.find(".variables_list_div")[0], {
    handle: '.ellipsis',
    animation: 100,
    ghostClass: 'ghost',
    group: 'local_vars_drag_' + function_index,
    onEnd: function (evt) {
      updateSequenceLocals(evt.oldIndex, evt.newIndex, function_obj);
      }
    });

  addSortableHandler(appender.find(".commands_list_div")[0], function_index);

  if (!function_obj.is_main) {
    Sortable.create(appender.find(".container_parameters_list")[0], {
      handle: '.ellipsis',
      animation: 100,
      ghostClass: 'ghost',
      group: 'parameters_drag_' + program.functions.indexOf(function_obj),
      onEnd: function (evt) {
        updateSequenceParameters(evt.oldIndex, evt.newIndex, function_obj);
        }
      });
    }

  if (function_obj.commands.length > 0) {
    var teste  = '.ui.sticky.sticky_cont_'+cont;
    $(teste).sticky({
      context: '.ui.bottom.attached.segment.commands_list_div.commands_cont_'+cont,
      scrollContext: '.ivprog_visual_panel',
      observeChanges: true,
      offset: 40,
      onStick: function (evt) {
        $(teste).css('top', '20px', 'important');
        },
      onBottom: function (evt) {
        $(teste).css('top', '20px', 'important');
        },
      onUnstick: function (evt) {
        $(teste).css('top', '20px', 'important');
        },
      onReposition: function (evt) {
        $(teste).css('top', '20px', 'important');
        },
      onScroll: function (evt) {
        $(teste).css('top', '20px', 'important');
        if (!isVisible($(teste), $(teste).parent())) {
          $(teste).removeClass('fixed');
          }
        },
      onTop: function (evt) {
        $(teste).css('top', '20px', 'important');
        }
      });
    }
  cont ++;
  appender.find('.add_parameter_button').popup({
    content : LocalizedStrings.getUI("text_add_parameters"),
    delay: { show: 750, hide: 0 }
    });
  return appender;
  }

function isVisible (element, container) {
  var elementTop = $(element).offset().top,
      elementHeight = $(element).height(),
      containerTop = $(container).offset().top,
      containerHeight = $(container).height() - 30;
  return ((((elementTop - containerTop) + elementHeight) > 0) && ((elementTop - containerTop) < containerHeight));
  }

window.evento_drag;

function updateProgramObjDrag () {
  const nodes = Array.prototype.slice.call( $('.all_functions').children() );
  let function_index;
  var start_index;
  let function_obj;
  $(evento_drag.item).parentsUntil(".all_functions").each(function (index) {
    const ref = $(this);
    if (ref.hasClass('function_div')) {
      function_index = nodes.indexOf(this);
      start_index = index;
      function_obj = ref;
      }
    });

  const path_target = [];
  $(evento_drag.item).parentsUntil(".all_functions").each(function () {
    if ($(this).hasClass('command_container')) {
      path_target.push(this);
      }
    });
  if (path_target.length == 0) {
    // console.log('soltou na raiz, na posicao: ' + evento_drag.newIndex + ' mas ainda nao sei de onde saiu ');
  } else {
    // console.log('soltou dentro de algum bloco, sequencia vem logo abaixo (de baixo pra cima): ');
    // console.log(path_target);
    }

  var index_each = [];
  var path_relative = [];
  for (var i = path_target.length - 1; i >= 0; i --) {
    if (i == (path_target.length - 1)) { // it is on the root
      var indice_na_raiz = function_obj.find('.command_container').index(path_target[i]);
    } else {
      if ($(path_target[i + 1]).hasClass('iftrue')) {
        if ($(path_target[i]).parent().hasClass('commands_if')) {
          path_relative.push('if');
          index_each.push($(path_target[i]).parent().find('.command_container').index(path_target[i]));
        } else {
          path_relative.push('else');
          index_each.push($(path_target[i]).parent().find('.command_container').index(path_target[i]));
        }
      } else if ($(path_target[i + 1]).hasClass('dowhiletrue')) {
        path_relative.push('dowhiletrue');
        index_each.push($(path_target[i + 1]).find('.command_container').index(path_target[i]));
      } else if ($(path_target[i + 1]).hasClass('repeatNtimes')) {
        path_relative.push('repeatNtimes');
        index_each.push($(path_target[i + 1]).find('.command_container').index(path_target[i]));
      } else if ($(path_target[i + 1]).hasClass('whiletrue')) {
        path_relative.push('whiletrue');
        index_each.push($(path_target[i + 1]).find('.command_container').index(path_target[i]));
      } else if ($(path_target[i + 1]).hasClass('switch')) {
        path_relative.push('switch');
        //index_each.push($(path_target[i + 1]).find('.command_container').index(path_target[i]));
        }
      }
    }
  // var index_in_block = -1;
  const is_in_else = $(evento_drag.item).parent().hasClass('commands_else');
  // index_in_block = $(evento_drag.item).parent().find('.command_container').index(evento_drag.item);
  const is_in_case_switch = $(evento_drag.item).parent().hasClass('case_commands_block');

  // Must find the element on the tree

  var command_start_point = window.program_obj.functions[function_index].commands[indice_na_raiz];
  var block_to_insert = command_start_point;
  for (var i = 0; i < index_each.length; i++) {
    if (path_relative[i] == "else") {
      block_to_insert = block_to_insert.commands_else[index_each[i]];
    } else if (path_relative[i] == "switch") {
    } else {
      block_to_insert = block_to_insert.commands_block[index_each[i]]
      }
    }

  //console.log('command_start_point', command_start_point);
  //console.log('block_to_insert', block_to_insert);

  // Now must insert the command on the tree, but must consider the 4 possible situations:
  // (1) it is inside one 'else' or; (2) it is inside a 'switch' or; (3) it is an standard case or; (4) it is on the root
  if (path_target.length == 0) { // it was released on the root
    window.program_obj.functions[function_index].commands.splice(evento_drag.newIndex - 1, 0, command_in_drag);
  } else if (is_in_else)  {
    if (block_to_insert.commands_else) {
      block_to_insert.commands_else.splice(evento_drag.newIndex, 0, command_in_drag);
    } else {
      block_to_insert.commands_else = [];
      block_to_insert.commands_else.push(command_in_drag);
      }
  } else if (is_in_case_switch) {
  } else {
    // verificar se tem alguma coisa no bloco:
    if (block_to_insert.commands_block) {
      block_to_insert.commands_block.splice(evento_drag.newIndex, 0, command_in_drag);
    } else {
      block_to_insert.commands_block = [];
      block_to_insert.commands_block.push(command_in_drag);
      }
    }
  window.draging = false;
  renderAlgorithm();
  }

function prepareDragHandler (evt) {
  window.draging = true;
  var nodes = Array.prototype.slice.call( $('.all_functions').children() );
  var function_index;
  var function_obj;
  $(evt.item).parentsUntil(".all_functions").each(function (index) {
    if ($(this).hasClass('function_div')) {
      function_index = nodes.indexOf(this);
      function_obj = window.program_obj.functions[function_index];
      }
    });

  command_in_drag = $(evt.item).data("command");

  //console.log('$(evt.item).parent(): ');
  //console.log($(evt.item).parent());

  // Find wich on from 4 possible situations
  if ($(evt.item).parent().hasClass('commands_list_div')) { // it is no root
    if (function_obj.commands.indexOf(command_in_drag) > -1) {
      function_obj.commands.splice(function_obj.commands.indexOf(command_in_drag), 1);
      }
  } else if ($(evt.item).parent().hasClass('commands_else')) { // it is on 'else' command
    if ($(evt.item).parent().data('command').commands_else.indexOf(command_in_drag) > -1) {
      $(evt.item).parent().data('command').commands_else.splice($(evt.item).parent().data('command').commands_else.indexOf(command_in_drag), 1);
      }
  } else if ($(evt.item).parent().hasClass('case_commands_block')) { // it is on 'switch':
  } else { // standard case
    if ($(evt.item).parent().data('command').commands_block.indexOf(command_in_drag) > -1) {
      $(evt.item).parent().data('command').commands_block.splice($(evt.item).parent().data('command').commands_block.indexOf(command_in_drag), 1);
      }
    }
  }

var command_in_drag;

function addSortableHandler (element, id_function) {
  var n_group = 'commands_drag_' + id_function;
  Sortable.create(element, {
    handle: '.command_drag',
    ghostClass: 'ghost',
    animation: 300,
    group: {name: n_group},
    onEnd: function (evt) {

      var nodes = Array.prototype.slice.call( $('.all_functions').children() );
      var function_index;
      var function_obj;
      $(evt.item).parentsUntil(".all_functions").each(function (index) {
        if ($(this).hasClass('function_div')) {
          function_index = nodes.indexOf(this);
          function_obj = window.program_obj.functions[function_index];
          }
       });

       registerUserEvent(function_obj.name, ActionTypes.MOVE_COMMAND, $(evt.item).data('command').type, '/', 'from: ' + evt.oldIndex + ' to: ' + evt.newIndex);
       //updateSequenceLocals(evt.oldIndex, evt.newIndex, function_obj);
       var itemEl = evt.item;  // dragged HTMLElement
       evt.to;    // target list
       evt.from;  // previous list
       evt.oldIndex;  // element's old index within old parent
       evt.newIndex;  // element's new index within new parent
       //console.log('::EVT::');
       //console.log(evt);

       window.evento_drag = evt;

       try {
        updateProgramObjDrag();
       } catch (e) {
        console.error(e);
        window.draging = false;
        }
      },
    onStart: function (evt) {
      //console.log("START::EVT::");
      //console.log(evt);
      //console.log("\n\ncommand_in_drag");
      try {
        prepareDragHandler(evt);
      } catch (e) {
        window.draging = false;
        }
      }
    });
  element = $(element);
  element.find(".iftrue").each(function( index ) {
    addSortableHandler($(this).find(".block_commands")[0], id_function);
    addSortableHandler($(this).find(".block_commands")[1], id_function);
    });
  element.find(".repeatNtimes").each(function( index ) {
    addSortableHandler($(this).find(".block_commands")[0], id_function);
    });
  element.find(".dowhiletrue").each(function( index ) {
    addSortableHandler($(this).find(".block_commands")[0], id_function);
    });
  element.find(".whiletrue").each(function( index ) {
    addSortableHandler($(this).find(".block_commands")[0], id_function);
    });
  element.find(".switch").each(function( index ) {
    $(this).find(".case_div").each(function( index ) {
      addSortableHandler($(this).find(".case_commands_block")[0], id_function);
      });
    });
  }

export function initVisualUI () {
  // MUST USE CONST, LET, OR VAR !!!!!!
  // const mainDiv = $('#visual-main-div');
  // fill mainDiv with functions and globals...
  // renderAlgorithm()...
  console.log("functions.js!initVisualUI(): version = " + ivprog_version + " (" + ivprog_build + ")"); //leo
  domConsole = new DOMConsole("ivprog-term-div");
  domConsole.hide();
  $(document.getElementById("ivprog-term-div")).draggable()
  $('.add_function_button').on('click', () => {
    addFunctionHandler();
  }).popup({
    content : LocalizedStrings.getUI("text_add_function"),
    delay: { show: 750, hide: 0 }
    });
  $('.add_global_button').on('click', () => {
    window.insertContext = true;
    GlobalsManagement.addGlobal(program, true);
    });

  $('#run_button').on('click', function () {
    showStopButton();
    runCode();
    });

  $('#download_file_button').on('click', function () { downloadFile(); });

  $('#upload_file_button').on('click', function () {
    $('#ivph_file').click().off('change').change(uploadFile);
    });

  $('#stop_button').on('click', function () {
    showRunButton();
    stopExecution();
    });

  $('.visual_coding_button').on('click', () => { toggleVisualCoding();});
  $('.textual_coding_button').on('click', () => { toggleTextualCoding(); });

  $('.assessment').on('click', () => {
    is_iassign = true;
    runCodeAssessment();
    });
  $('.div_toggle_console').on('click', () => { toggleConsole(); });
  $('.expand_button').on('click', () => { full_screen(); });
  $('.help_button').on('click', () => {
    console.log("functions.js: initVisualUI(.): missing code to get the current language");
    try { //TODO get the current language
      // "pt" => URL = https://www.usp.br/line/ivprog/manual_pt
      // "en" => URL = https://www.usp.br/line/ivprog/en/manual_en
      //var locStr = LocalizedStrings.getInstance(); // Erro: TypeError: _services_localizedStringsService__WEBPACK_IMPORTED_MODULE_2__.LocalizedStrings.getInstance is not a function
      //var locStr = LanguageService.getCurrentLangFuncs().main_function; // Erro: TypeError: _services_languageService_js__WEBPACK_IMPORTED_MODULE_20__.getCurrentLangFuncs is not a function
      //var str = JSON.stringfy(locStr);
      //console.log("functions.js: initVisualUI(.): LocalizedStrings.getInstance=|" + str + "|");
    } catch (ex) { console.log("Erro: " + ex); }

    // window.open('https://www.usp.br/line/ivprog/', '_blank');
    window.open(URLHELP, '_blank'); // to link help button ('?') with iVProg help site

    });
  $('.main_title h2').prop('title', LocalizedStrings.getUI('text_ivprog_description'));
  $('.ivprog_version').text('v' + ivprog_version).prop('title', LocalizedStrings.getUI('text_ivprog_version') + ' ' + ivprog_version + ' (' + ivprog_build + ')');

  var time_show = 750;
  $('.visual_coding_button').popup({
    content : LocalizedStrings.getUI("tooltip_visual"),
    delay: { show: time_show, hide: 0 }
    });
  $('.textual_coding_button').popup({
    content : LocalizedStrings.getUI("tooltip_textual"),
    delay: { show: time_show, hide: 0 }
    });
  $('.upload_file_button').popup({
    content : LocalizedStrings.getUI("tooltip_upload"),
    delay: { show: time_show, hide: 0 }
    });
  $('.download_file_button').popup({
    content : LocalizedStrings.getUI("tooltip_download"),
    delay: { show: time_show, hide: 0 }
    });
  // Not implemented yet, so removed for now... (those were presented disabled since initial version until 2024/10/10)
  // $('.undo_button').popup({ content : LocalizedStrings.getUI("tooltip_undo"), delay: { show: time_show, hide: 0 } });
  // $('.redo_button').popup({ content : LocalizedStrings.getUI("tooltip_redo"), delay: { show: time_show, hide: 0 } });
  $('.run_button').popup({
    content : LocalizedStrings.getUI("tooltip_run"),
    delay: { show: time_show, hide: 0 }
    });
  $('.assessment_button').popup({
    content : LocalizedStrings.getUI("tooltip_evaluate"),
    delay: { show: time_show, hide: 0 }
    });
  $('.help_button').popup({
    content : LocalizedStrings.getUI("tooltip_help") + ' - ' + LocalizedStrings.getUI("text_ivprog_version") + ' ' + ivprog_version + ' (' + ivprog_build + ')',
    delay: { show: time_show, hide: 0 }
    });
  $('.add_global_button').popup({
    content : LocalizedStrings.getUI("tooltip_add_global"),
    delay: { show: time_show, hide: 0 }
    });
  $('.div_toggle_console').popup({
    content : LocalizedStrings.getUI("tooltip_console"),
    delay: { show: time_show, hide: 0 }
    });

  Sortable.create(listWithHandle, {
    handle: '.glyphicon-move',
    animation: 100,
    ghostClass: 'ghost',
    group: 'functions_divs_drag',
    onEnd: function (evt) { updateSequenceFunction(evt.oldIndex, evt.newIndex); }
    });

  var listGlobalsHandle = document.getElementById("listGlobalsHandle");
  Sortable.create(listGlobalsHandle, {
    handle: '.ellipsis',
    animation: 100,
    ghostClass: 'ghost',
    group: 'globals_divs_drag',
    onEnd: function (evt) { updateSequenceGlobals(evt.oldIndex, evt.newIndex); }
    });
  }

export function setTestCases (testCases) {
  _testCases = testCases;
  }

export function getTestCases () {
  // Deep clone of test cases to avoid unauthorized modification
  // TODO: It may be not possible to use this once custom test are fully implemented
  return JSON.parse(JSON.stringify(_testCases));
  }

var is_iassign = false;

function updateSequenceParameters (oldIndex, newIndex, function_obj) {
  function_obj.parameters_list.splice(newIndex, 0, function_obj.parameters_list.splice(oldIndex, 1)[0]);
  }

function updateSequenceLocals (oldIndex, newIndex, function_obj) {
  function_obj.variables_list.splice(newIndex, 0, function_obj.variables_list.splice(oldIndex, 1)[0]);
  }

function updateSequenceGlobals (oldIndex, newIndex) {
  program_obj.globals.splice(newIndex, 0, program_obj.globals.splice(oldIndex, 1)[0]);
  }

function updateSequenceFunction (oldIndex, newIndex) {
  program_obj.functions.splice(newIndex, 0, program_obj.functions.splice(oldIndex, 1)[0]);
  }

function runCodeAssessment () {
  if (isRunning) {
    // cannot run assessment or it's already running
    return -1;
    }

  let strCode = null;
  is_iassign = false;
  window.studentGrade = null;

  if (settingsProgrammingTypes == "textual") {
    strCode = TextEditor.getCode();
  } else {
    strCode = CodeManagement.generate();
    }

  if (strCode == null) {
    // No code, so no assessment
    return -1;
    }

  toggleConsole(true);

  try {
    const data = SemanticAnalyser.analyseFromSource(strCode);
    isRunning = true;
    const runner = new IVProgAssessment(data, _testCases, domConsole);
    runner.runTest().then(grade => {
      if (!is_iassign) {
        parent.getEvaluationCallback(grade);
      } else {
        is_iassign = false;
      }
      isRunning = false;
    }).catch( err => {
      console.log(err);
      isRunning = false;
    });
  } catch (error) {
    isRunning = false;
    domConsole.err(error.message);
    console.log(error);
    if (!is_iassign) {
      parent.getEvaluationCallback(0);
    } else {
      is_iassign = false;
      }
    }
  return 0;
  }

function runCode () {
  if (isRunning) {
    return;
    }
  let strCode = null;
  if (settingsProgrammingTypes == "textual") {
    strCode = TextEditor.getCode();
  } else {
    strCode = CodeManagement.generate();
    }
  if (strCode == null) {
    return;
    }
  toggleConsole(true);

  // if(domConsole == null)
  //   domConsole = new DOMConsole("#ivprog-term");
  //$("#ivprog-term").slideDown(500);
  try {
    const data = SemanticAnalyser.analyseFromSource(strCode);
    proc = new IVProgProcessor(data);
    proc.registerInput(domConsole);
    proc.registerOutput(domConsole);
    $("#ivprog-term").addClass('ivprog-term-active');
    isRunning = true;
    proc.interpretAST().then( _ => {
      scheduleCall(() => {
        if (domConsole.pending_writes.length == 0) {
          if (proc.mode === Modes.ABORT) {
            domConsole.info(LocalizedStrings.getMessage("aborted_execution"));
          } else {
            domConsole.info(LocalizedStrings.getMessage("success_execution"));
          }
          $("#ivprog-term").removeClass('ivprog-term-active');
          isRunning = false;
          proc = null;
          showRunButton();
          return true;
        }
        return false;
      },100);
    }).catch(err => {
      scheduleCall(() => {
        if (domConsole.pending_writes.length == 0) {
          if (err instanceof Error) {
            domConsole.err(err.message);
          } else {
            domConsole.err(err);
            }
          $("#ivprog-term").removeClass('ivprog-term-active');
          isRunning = false;
          proc = null;
          showRunButton();
          return true;
        }
        return false;
      },100);
    })
  } catch (error) {
    scheduleCall(() => {
      if (domConsole.pending_writes.length == 0) {
        isRunning = false;
        proc = null;
        showRunButton();
        domConsole.err(error.message);
        console.log(error);
        return true;
        }
      return false;
    },100);
    }
  }

function toggleConsole (is_running) {
  if (is_running) {
    $('.ivprog-term-div').css('display', 'block');
    $('#ivprog-term').css('min-height', '160px');
    if (domConsole != null)
      domConsole.focus();
    //$('#ivprog-term').css('margin-top', '-170px');
    return;
  } else {
    domConsole.hide();
    return;
    }

  if ($('#ivprog-term').css('min-height') == '160px') {
    // esconder
    $('.ivprog-term-div').css('display', 'none');
    $('#ivprog-term').css('min-height', '0');
    //$('#ivprog-term').css('margin-top', '-30px');
    //$('#ivprog-term').css('padding', '5px');
  } else {
    // mostrar
    $('.ivprog-term-div').css('display', 'block');
    $('#ivprog-term').css('min-height', '160px');
    //$('#ivprog-term').css('margin-top', '-170px');
    }
  }

// function waitToCloseConsole () {
//   domConsole.info("Aperte qualquer tecla para fechar...");
//   const p = new Promise((resolve, _) => {
//     domConsole.requestInput(resolve, true);
//   });
//   p.then( _ => {
//     domConsole.dispose();
//     domConsole = null;
//     $("#ivprog-term").hide();
//   })
// }

function toggleTextualCoding () {
  let code = null;
  if (settingsProgrammingTypes != "textual") {
    code = CodeManagement.generate();
    if (code == null) {
      return;
      }
    }


  $('.ivprog_visual_panel').css('display', 'none');
  $('.ivprog_textual_panel').css('display', 'block');
  $('.ivprog_textual_panel').removeClass('loading');
  TextEditor.updateEditor();
  if (code != null)
    TextEditor.setCode(code);
  //$('.ivprog_textual_code').text(code);
  $('.visual_coding_button').removeClass('active');
  $('.textual_coding_button').addClass('active');
  }

function toggleVisualCoding () {
  $('.ivprog_textual_panel').addClass('loading');
  $('.ivprog_textual_panel').css('display', 'none');
  $('.ivprog_visual_panel').css('display', 'block');
  $('.textual_coding_button').removeClass('active');
  $('.visual_coding_button').addClass('active');
  }

function removeParameter (function_obj, parameter_obj, parameter_container) {
  registerUserEvent(parameter_obj.name, ActionTypes.REMOVE_FUNCTION_PARAM, function_obj.name);
  var index = function_obj.parameters_list.indexOf(parameter_obj);
  if (index > -1) {
    window.insertContext = true;
    function_obj.parameters_list.splice(index, 1);
    }
  $(parameter_container).fadeOut();
  }

function updateParameterType (parameter_obj, new_type, function_name, new_dimensions = 0) {
  registerUserEvent(parameter_obj.name, ActionTypes.CHANGE_PARAM_TYPE, function_name, new_type, new_dimensions);
  parameter_obj.type = new_type;
  parameter_obj.dimensions = new_dimensions;

  if (new_dimensions > 0) {
    parameter_obj.rows = new_dimensions;
    parameter_obj.columns = 2;
    }
  }

function renderParameter (function_obj, parameter_obj, function_container) {
  let ret = "";
  ret += '<div class="ui label function_name_parameter pink"><i class="ui icon ellipsis vertical inverted"></i>';
  if (parameter_obj.reference)
    ret += '<input type="checkbox" checked class="by_reference">';
  else
    ret += '<input type="checkbox" class="by_copy">';

  ret += '<div class="ui dropdown parameter_type">';

  if (parameter_obj.dimensions > 0) {
    ret += '<div class="text">'+ LocalizedStrings.getUI('vector')+':'+LocalizedStrings.getUI(`type_${parameter_obj.type.toLowerCase()}`);
    if (parameter_obj.dimensions == 1) {
      ret += ' [ ] ';
    } else {
      ret += ' [ ] [ ] ';
      }
    ret += '</div>';
  } else {
    ret += '<div class="text">'+LocalizedStrings.getUI(`type_${parameter_obj.type.toLowerCase()}`)+'</div>';
    }
  ret += '<div class="menu">';

  for (const tm in Types) {
    if (tm == Types.VOID.toUpperCase()) {
      continue;
      }
    ret += '<div class="item ' + (parameter_obj.type == tm.toLowerCase() && parameter_obj.dimensions == 0 ? ' selected ' : '') + '" data-type="'+tm+'" >'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
    }

  ret += '<div class="item ' + (parameter_obj.dimensions == 1 ? ' selected ' : '') + '">'
    + '<i class="dropdown icon"></i>' + LocalizedStrings.getUI('vector')
    +  '<div class="menu">';

  for (var tm in Types) {
    if (tm == Types.VOID.toUpperCase()) {
      continue;
      }
    ret += '<div class="item ' + (parameter_obj.type == tm.toLowerCase() &&  parameter_obj.dimensions == 1 ? ' selected ' : '') + '" data-text="'+ LocalizedStrings.getUI('vector')+':'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+' [ ] " data-type="'+tm+'" data-dimensions="1"> '+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
    }
  ret += '</div></div>';
  ret += '<div class="item ' + (parameter_obj.dimensions == 2 ? ' selected ' : '') + '">'
    + '<i class="dropdown icon"></i>' + LocalizedStrings.getUI('matrix')
    +  '<div class="menu">';

  for (var tm in Types) {
    if (tm == Types.VOID.toUpperCase()) {
      continue;
      }
    ret += '<div class="item ' + (parameter_obj.type == tm.toLowerCase() &&  parameter_obj.dimensions == 2 ? ' selected ' : '') + '" data-text="'+ LocalizedStrings.getUI('matrix')+':'+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+' [ ] " data-type="'+tm+'" data-dimensions="2"> '+LocalizedStrings.getUI(`type_${tm.toLowerCase()}`)+'</div>';
    }
  ret += '</div></div>';
  ret += '</div></div>';
  ret += '<div class="parameter_div_edit"><span class="span_name_parameter label_enable_name_parameter">'+parameter_obj.name+'</span></div> ';
  ret += ' <i class="yellow inverted icon times remove_parameter"></i></div>';
  ret = $(ret);

  function_container.find('.container_parameters_list').append(ret);

  ret.find('.remove_parameter').on('click', function(e){
    removeParameter(function_obj, parameter_obj, ret);
  });

  ret.find('.ui.dropdown.parameter_type').dropdown({
    onChange: function(_, __, $selectedItem) {
      if ($selectedItem.data('dimensions')) {
        updateParameterType(parameter_obj, Types[$selectedItem.data('type')], function_obj.name, $selectedItem.data('dimensions'));
      } else {
        updateParameterType(parameter_obj, Types[$selectedItem.data('type')], function_obj.name);
      }
    },
    selectOnKeydown: false
  });

  ret.find('.parameter_div_edit').on('click', function(e){
    registerUserEvent(function_obj.name, ActionTypes.ENTER_CHANGE_PARAM_NAME, parameter_obj.name);
    enableNameParameterUpdate(parameter_obj, ret, function_obj);
  });

  ret.find('input:checkbox').change(function() {
    parameter_obj.reference = this.checked
    AlgorithmManagement.renderAlgorithm();
  });

  ret.find('.by_reference').popup({
    content : LocalizedStrings.getUI("text_parameter_reference"),
    delay: { show: 750, hide: 0 }
  });

  ret.find('.by_copy').popup({
    content : LocalizedStrings.getUI("text_parameter_copy"),
    delay: { show: 750, hide: 0 }
  });

  return ret;
}

function updateParameterName (parameter_var, new_name, parameter_obj_dom, function_obj) {

  if (parameter_var.name == new_name) {
    return;
  }

  if (isValidIdentifier(new_name)) {
    if (variableNameAlreadyExists(new_name, function_obj)) {
      Utils.renderErrorMessage(parameter_obj_dom.find('.parameter_div_edit'), LocalizedStrings.getError('inform_valid_param_duplicated', [new_name, function_obj.name]));
    } else {
      registerUserEvent(function_obj.name, ActionTypes.RENAME_FUNCTION_PARAM, parameter_var.name, new_name);
      parameter_var.name = new_name;
    }
  } else {
    Utils.renderErrorMessage(parameter_obj_dom.find('.parameter_div_edit'), LocalizedStrings.getError('inform_valid_identifier'));
  }
}

function variableNameAlreadyExists (name_var, function_obj) {

  if (function_obj.parameters_list) {
    for (var i = 0; i < function_obj.parameters_list.length; i++) {
      if (function_obj.parameters_list[i].name == name_var) {
        return true;
      }
    }
  }

  if (function_obj.variables_list) {
    for (var i = 0; i < function_obj.variables_list.length; i++) {
      if (function_obj.variables_list[i].name == name_var) {
        return true;
      }
    }
  }

  return false;
}

function updateFunctionName (function_var, new_name, function_obj_dom) {

  if (function_var.name == new_name) {
    return;
  }

  if (isValidIdentifier(new_name)) {
    if (functionNameAlreadyExists(new_name)) {
      Utils.renderErrorMessage(function_obj_dom.find('.function_name_div'), LocalizedStrings.getError('inform_valid_function_duplicated', [new_name]));
    } else {
      registerUserEvent(function_var.name, ActionTypes.RENAME_FUNCTION, new_name);
      function_var.name = new_name;
    }
  } else {
    Utils.renderErrorMessage(function_obj_dom.find('.function_name_div'), LocalizedStrings.getError('inform_valid_identifier'));
  }
}

function functionNameAlreadyExists (function_name) {
  for (var i = 0; i < window.program_obj.functions.length; i++) {
    if (window.program_obj.functions[i].name == function_name) {
      return true;
    }
  }
  return false;
}

var opened_name_parameter = false;
var opened_input_parameter = null;
function enableNameParameterUpdate (parameter_obj, parent_node, function_obj) {
  if (opened_name_parameter) {
    opened_input_parameter.focus();
    return;
  }
  opened_name_parameter = true;
  parent_node = $(parent_node);

  var input_field;

  parent_node.find('.span_name_parameter').text('');
  input_field = $( "<input type='text' class='width-dynamic input_name_function' autocomplete='off' autocorrect='off' autocapitalize='off' spellcheck='false' value='"+parameter_obj.name+"' />" );
  input_field.insertBefore(parent_node.find('.span_name_parameter'));

  input_field.on('input', function() {
    var inputWidth = input_field.textWidth()+10;
    opened_input_parameter = input_field;
    input_field.focus();

    var tmpStr = input_field.val();
    input_field.val('');
    input_field.val(tmpStr);

    input_field.css({
        width: inputWidth
    })
  }).trigger('input');

  input_field.focusout(function() {
    /// update array:
    if (input_field.val().trim()) {
      updateParameterName(parameter_obj, input_field.val().trim(), parent_node, function_obj);
      parent_node.find('.span_name_parameter').text(parameter_obj.name);
    }
    input_field.off();
    input_field.remove();

    /// update elements:
    opened_name_parameter = false;
    opened_input_parameter = false;
  });

  input_field.on('keydown', function(e) {
    var code = e.keyCode || e.which;
    if(code == 13) {
      if (input_field.val().trim()) {
        updateParameterName(parameter_obj, input_field.val().trim(), parent_node, function_obj);
        parent_node.find('.span_name_parameter').text(parameter_obj.name);
      }
      input_field.off();
      input_field.remove();

      /// update elements:
      opened_name_parameter = false;
      opened_input_parameter = false;

    }
    if(code == 27) {
      parent_node.find('.span_name_parameter').text(parameter_obj.name);
      input_field.off();
      input_field.remove();

      /// update elements:
      opened_name_parameter = false;
      opened_input_parameter = false;
    }
  });
  input_field.select();
}

var opened_name_function = false;
var opened_input = null;
var previousPadding = null;
function enableNameFunctionUpdate (function_obj, parent_node) {
  if (opened_name_function) {
    opened_input.focus();
    return;
  }
  parent_node = $(parent_node);
  parent_node.find('.span_name_function').text('');
  var input_field;
  if (!previousPadding) {
    previousPadding = parent_node.find('.span_name_function').css('padding-left');
  }
  parent_node.find('.span_name_function').css('padding-left', '0');
  parent_node.find('.span_name_function').css('padding-right', '0');

  input_field = $( "<input type='text' class='width-dynamic input_name_function' autocomplete='off' autocorrect='off' autocapitalize='off' spellcheck='false' value='"+function_obj.name+"' />" );
  input_field.insertBefore(parent_node.find('.span_name_function'));

  input_field.on('input', function() {
    var inputWidth = input_field.textWidth()+10;
    opened_input = input_field;
    input_field.focus();

    var tmpStr = input_field.val();
    input_field.val('');
    input_field.val(tmpStr);

    input_field.css({
        width: inputWidth
    })
  }).trigger('input');

  input_field.focusout(function() {
    /// update array:
    if (input_field.val().trim()) {
      updateFunctionName(function_obj, input_field.val().trim(), parent_node);
    }
    input_field.off();
    input_field.remove();
    parent_node.find('.span_name_function').css('padding-left', previousPadding);
    parent_node.find('.span_name_function').css('padding-right', previousPadding);
    parent_node.find('.span_name_function').text(function_obj.name);

    /// update elements:
    opened_name_function = false;
    opened_input = false;
  });

  input_field.on('keydown', function(e) {
    var code = e.keyCode || e.which;
    if(code == 13) {
      if (input_field.val().trim()) {
        updateFunctionName(function_obj, input_field.val().trim(), parent_node);
      }
      input_field.off();
      input_field.remove();
      parent_node.find('.span_name_function').css('padding-left', previousPadding);
      parent_node.find('.span_name_function').css('padding-right', previousPadding);
      parent_node.find('.span_name_function').text(function_obj.name);

      /// update elements:
      opened_name_function = false;
      opened_input = false;
    }
    if(code == 27) {

      input_field.off();
      input_field.remove();
      parent_node.find('.span_name_function').css('padding-left', previousPadding);
      parent_node.find('.span_name_function').css('padding-right', previousPadding);
      parent_node.find('.span_name_function').text(function_obj.name);

      /// update elements:
      opened_name_function = false;
      opened_input = false;
    }
  });
  input_field.select();

}

export function addFunctionChangeListener (callback) {
  functionsChangeListeners.push(callback);
  return functionsChangeListeners.length - 1;
}

export function addGlobalChangeListener (callback) {
  globalChangeListeners.push(callback);
  return globalChangeListeners.length - 1;
}

export function removeGlobalListener (index) {
  globalChangeListeners.splice(index, 1);
}

export function removeFunctionListener (index) {
  functionsChangeListeners.splice(index);
}

function scheduleCall (callback, time) {
  const scheduled_call = () => {
    const id = setInterval(() => {
      if(callback()) {
        clearInterval(id);
      }
    }, time)
  }
  scheduled_call();
}

function showRunButton () {
  document.getElementById('run_button').style.display = 'inline';
  document.getElementById('stop_button').style.display = 'none';
}

function showStopButton () {
  document.getElementById('run_button').style.display = 'none';
  document.getElementById('stop_button').style.display = 'inline';
}

function stopExecution () {
  domConsole.clearPendingWrites();
  domConsole.cancelPendingInputRequests();
  if(!isRunning) {
    return;
  }
  proc.mode = Modes.ABORT;
}

function downloadFile () {

  var contentToSend = '{}\n::algorithm::';

  contentToSend = generator();
  if (contentToSend == null) { // incomplete program, already highlighted to the user
    return;
    }

  var date = new Date();
  var temp = date.toISOString().split('T')[0] + "_" + date.toTimeString().split(' ')[0].replaceAll(':', '-');
  var blob = new Blob([contentToSend], { type: "text/plain;charset=utf-8" });
  saveAs(blob, "ivprog-exported_" + temp + ".ivph");
  }

// Upload file IVPH
function uploadFile (evt) {
  var oFReader = new FileReader();
  //N oFReader.readAsText(document.getElementById("ivph_file").files[0]);
  oFReader.readAsText(document.getElementById("ivph_file").files[0], "UTF-8"); //N Gleyce

  oFReader.onload = function (oFREvent) {
    var txt = oFREvent.target.result;
    var msg_err = ""; // help debug
    try {
      if (txt.indexOf("::algorithm::") >= 0 || txt.indexOf('"test_cases"') >= 0) {
        //leo/lucas Version with "test-cases": { "version": "x.y",\n "code": ... \n "test_cases":... }
        msg_err += "(1) Inside if ::algorithm:: or test_cases\n";
        prepareActivityToStudent(txt, true); // in ./src/ivprog/js/iassign-integration-functions.js
        msg_err += "(2) After prepareActivityToStudent(.)\n";
        console.debug("js/visualUI/functions.js!uploadFile(.): code=" + txt.code);
      } else {
        //N ivprogCore.setPreviousAlgorithm(txt);
        //N window.renderAlgorithm();
        //N Gleyce: start
        msg_err += "(3) Inside else\n";

        // First try the old iVProg syntax to program (translate texto to data object)
        console.log("js/visualUI/functions.js!uploadFile(.): read IVPH (allow comment)");
        const code_obj = textParser(txt);
        if (code_obj) {
          // If succeed, translate data objects to visual block 
          modelParser(code_obj);
          msg_err += "(4) Inside code_obj after modelParser(.)\n";
          // Render algorithm into the visual interface
          window.renderAlgorithm();
          msg_err += "(5) Inside code_obj after window.renderAlgorithm()\n";
        } else {
          // If first try failed, present a warning
          console.error("js/visualUI/functions.js: failed in the translation from texto to iVProg code");
          alert("Something was wrong! Please, check if the syntax code of your file is valid to iVProg");
          }
        //N Gleyce: end
        }
    } catch (e) {
      // console.log(e); - to avoid error in printing: TypeError: cyclic object
      // try with JSON.stringify(e)?
      console.log("js/visualUI/functions.js!uploadFile(.): erro!\n" + msg_err);
      }
    }; // oFReader.onload = function(oFREvent)
  } // function uploadFile(evt)