// iVProg - www.usp.br/line/ivprog
// LInE - Free Education, Private Data

import { setTestCases, getTestCases } from "../visualUI/functions";
import { generate } from "../visualUI/code_generator";
import { IVProgAssessment } from "../assessment/ivprogAssessment";
import { TestConsole } from "./testConsole";
import { parseLogs } from "./../services/userLog";
import { SemanticAnalyser } from "../processor/semantic/semanticAnalyser";
import { Maybe } from "./maybe";
import { parserCodeVisual } from "./codeParser";

// Settings of the format 1.0 ({ name: true }) translated to the previous one ([{ name, value: "on" }], only the checked ones)
function settingsToList (settings) {
  return Object.keys(settings || {})
    .filter((name) => settings[name])
    .map((name) => ({ name: name, value: settings[name] === true ? "on" : settings[name] }));
  }

// Settings of the previous format translated to the format 1.0
function settingsToObject (list) {
  const settings = {};
  (list || []).forEach((item) => { settings[item.name] = item.value === "on" ? true : item.value; });
  return settings;
  }

// Read the format 1.0 (a single JSON): { version, code | algorithm, test_cases, logs, settings }
// Returns null if 'data' is not in this format
function parseActivityDataJSON (data, ignore_logs) {
  let json;
  try {
    json = JSON.parse(data);
  } catch (e) {
    return null;
    }
  if (json === null || typeof json !== "object" || !("test_cases" in json || "code" in json || "algorithm" in json)) {
    return null;
    }
  if (!ignore_logs && Array.isArray(json.logs)) {
    parseLogs(JSON.stringify(json.logs));
    }
  const settings = json.settings || {};
  const programming = settings.programming || {};
  return {
    testcases: json.test_cases || [],
    settings_programming_type: [{ name: "programming_type", value: programming.programming_type || "visual" }],
    settings_data_types: settingsToList(settings.datatypes),
    settings_commands: settingsToList(settings.commands),
    settings_functions: settingsToList(settings.functions),
    settings_filter: settingsToList(settings.filter),
    algorithm_in_ilm: json.code || json.algorithm || null,
    };
  }

// Read the activity, in the format 1.0 or in the previous one (JSON + "::algorithm::" + "::logs::")
function parseActivityData (data, ignore_logs=false) {
  const content_json = parseActivityDataJSON(data, ignore_logs);
  if (content_json) {
    return Maybe.some(content_json);
    }
  let algorithm_in_ilm = null;
  if (data.split("\n::algorithm::")[1]) {
    algorithm_in_ilm = data.split("\n::algorithm::")[1].split("\n::logs::")[0];
    const logs = data.split("\n::algorithm::")[1].split("\n::logs::")[1];
    if (logs != null && ignore_logs == false) {
      try {
        parseLogs(logs);
      } catch (e) {}
        }
      }
  let content;
  try {
    content = JSON.parse(data.split("\n::algorithm::")[0]);
    content["algorithm_in_ilm"] = algorithm_in_ilm;
  } catch (e) {
    console.error(e);
    return Maybe.none();
    }
  return Maybe.some(content);
  }

function configAuxiliar (obj_config) {
  return new Map(Object.keys(obj_config).map(key => [key, obj_config[key]]))
  }
    
function setActivityConfig (config_json) {
  ivprogCore.Config.activity_commands = configAuxiliar(config_json.commands);
  ivprogCore.Config.activity_functions = configAuxiliar(config_json.functions);
  ivprogCore.Config.activity_datatypes = configAuxiliar(config_json.datatypes);
  ivprogCore.Config.activity_filter = configAuxiliar(config_json.filter);
  ivprogCore.Config.activity_programming_type = configAuxiliar(config_json.programming);
  }

// @Calledby: js/iassign-integration-functions.js!prepareActivityToStudent(.)
export function setPreviousAlgorithm (code) {  
  var code_obj = null;
  try {
    code_obj = ivprogCore.parseCode(code);
    var result = parserCodeVisual(code_obj); // in js/util/codeParser.js
    if (result == null) { // force exception to "iassign-integration-functions.js" identify error in the current format try
      console.log("js/util/iassignHelpers.js!setPreviousAlgorithm(code): returned empty");
      return null;
      // throw new Error("js/util/iassignHelpers.js!setPreviousAlgorithm(code): returned empty");
      }
    console.log("js/util/iassignHelpers.js!setPreviousAlgorithm(code): parserCodeVisual(.) returned: " + result);
    return result;
  } catch (e) {
    showInvalidData()
    console.log(e)
    return
    }
  }

export function prepareActivityToStudentHelper (ilm_cont, ignore_logs=false) {
  const maybe_content = parseActivityData(ilm_cont, ignore_logs);
  return maybe_content.map((content) => {
    const testCases = content.testcases;
    setTestCases(testCases);

    let prog_type = null;
    if (content.settings_programming_type) {
      prog_type = content.settings_programming_type[0].value;
    } else {
      prog_type = "visual";
      }

    setActivityConfig({
      programming: { programming_type: prog_type },
      functions: settingsToObject(content.settings_functions),
      datatypes: settingsToObject(content.settings_data_types),
      commands: settingsToObject(content.settings_commands),
      filter: settingsToObject(content.settings_filter),
      });

    return {
      settingsProgrammingType: prog_type,
      settingsDataTypes: content.settings_data_types,
      settingsCommands: content.settings_commands,
      settingsFunctions: content.settings_functions,
      algorithmInIlm: content.algorithm_in_ilm,
      settingsFilter: content.settings_filter,
      };
    });
  }

function compareArray (a, b) {
  for (let i = 0; i < a.length; ++i) {
    const elementA = a[i];
    const elementB = b[i];
    if (elementA != elementB) {
      return false;
      }
    }
  return true;
  }

function compareTestcases (original, student) {
  if (original.length != student.length) {
    return false;
    }
  for (let i = 0; i < original.length; ++i) {
    const elementO = original[i];
    const elementS = student[i];
    if (!compareArray(elementO.input, elementS.input)) {
      return false;
      }
    if (!compareArray(elementO.output, elementS.output)) {
      return false;
      }
    }
  return true;
  }

export function autoEval (originalData, callback, code = generate()) {
  //console.debug(code);
  const original = parseActivityData(originalData, true).getOrElse(undefined);
  if (original == null) {
    alert("iAssign did not provide the original activity data!");
    return callback(null);
    }
  if (code == null) {
    return callback(-1); // @FeedbackConvention Casos de teste vazios
  } else {
    if (!compareTestcases(original.testcases, getTestCases())) {
      return callback(-2); // @FeedbackConvention Casos de teste alterados pelo aluno
      }
    try {
      const ast_code = SemanticAnalyser.analyseFromSource(code);
      const con = new TestConsole([]);
      const autoAssessment = new IVProgAssessment(ast_code, original.testcases, con);
      autoAssessment.runTest().then((grade) => callback(grade)).catch((err) => {
          console.log(err);
          callback(-5); // @FeedbackConvention Falha na execução
        });
    } catch (e) {
      console.error(e);
      callback(-5);
      }
    }
  }