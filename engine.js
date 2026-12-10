/*! Generated from curve_engine.py and score_engine.py. Do not edit.
    Includes Transcrypt runtime, Copyright 2014–2023 Jacques de Hooge, GEATEC engineering.
    Apache-2.0, see assets/licenses/Transcrypt.txt. */

// copy.js
function _copy(isDeep, obj) {
  let result;
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) {
    result = /* @__PURE__ */ new Date();
    result.setTime(obj.getTime());
    return result;
  }
  if (obj instanceof Array) {
    result = [];
    for (let i = 0, len2 = obj.length; i < len2; i++) {
      result[i] = isDeep ? _copy(isDeep, obj[i]) : obj[i];
    }
    return result;
  }
  if (obj instanceof Object) {
    result = {};
    for (let attr in obj) {
      if (obj.hasOwnProperty(attr)) result[attr] = isDeep ? _copy(isDeep, obj[attr]) : obj[attr];
    }
    return result;
  }
  throw new Error("Copy not implemented for type ".concat(Object.prototype.toString.call(obj)));
}
function py_copy(obj) {
  return _copy(false, obj);
}

// org.transcrypt.__runtime__.js
var __name__ = "org.transcrypt.__runtime__";
var __envir__ = {};
__envir__.interpreter_name = "python";
__envir__.transpiler_name = "transcrypt";
__envir__.executor_name = __envir__.transpiler_name;
__envir__.transpiler_version = "3.9.5";
function __get__(aThis, func, quotedFuncName) {
  if (aThis) {
    if (aThis.hasOwnProperty("__class__") || typeof aThis == "string" || aThis instanceof String) {
      if (quotedFuncName) {
        Object.defineProperty(aThis, quotedFuncName, {
          value: function() {
            var args = [].slice.apply(arguments);
            return func.apply(null, [aThis].concat(args));
          },
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
      return function() {
        var args = [].slice.apply(arguments);
        return func.apply(null, [aThis.__proxy__ ? aThis.__proxy__ : aThis].concat(args));
      };
    } else {
      return func;
    }
  } else {
    return func;
  }
}
var py_metatype = {
  __name__: "type",
  __bases__: [],
  __new__: function(meta, name, bases, attribs) {
    var cls = function() {
      var args = [].slice.apply(arguments);
      return cls.__new__(args);
    };
    for (var index = bases.length - 1; index >= 0; index--) {
      var base = bases[index];
      for (var attrib in base) {
        var descrip = Object.getOwnPropertyDescriptor(base, attrib);
        if (descrip == null) {
          continue;
        }
        Object.defineProperty(cls, attrib, descrip);
      }
      for (let symbol of Object.getOwnPropertySymbols(base)) {
        let descrip2 = Object.getOwnPropertyDescriptor(base, symbol);
        Object.defineProperty(cls, symbol, descrip2);
      }
    }
    cls.__metaclass__ = meta;
    cls.__name__ = name.startsWith("py_") ? name.slice(3) : name;
    cls.__bases__ = bases;
    for (var attrib in attribs) {
      var descrip = Object.getOwnPropertyDescriptor(attribs, attrib);
      Object.defineProperty(cls, attrib, descrip);
    }
    for (let symbol of Object.getOwnPropertySymbols(attribs)) {
      let descrip2 = Object.getOwnPropertyDescriptor(attribs, symbol);
      Object.defineProperty(cls, symbol, descrip2);
    }
    return cls;
  }
};
py_metatype.__metaclass__ = py_metatype;
var object = {
  __init__: function(self) {
  },
  __metaclass__: py_metatype,
  __name__: "object",
  __bases__: [],
  __new__: function(args) {
    var instance = Object.create(this, { __class__: { value: this, enumerable: true } });
    if ("__getattr__" in this || "__setattr__" in this) {
      instance.__proxy__ = new Proxy(instance, {
        get: function(target, name) {
          let result = target[name];
          if (result == void 0) {
            return target.__getattr__(name);
          } else {
            return result;
          }
        },
        set: function(target, name, value) {
          try {
            target.__setattr__(name, value);
          } catch (exception) {
            target[name] = value;
          }
          return true;
        }
      });
      instance = instance.__proxy__;
    }
    this.__init__.apply(null, [instance].concat(args));
    return instance;
  }
};
function __class__(name, bases, attribs, meta) {
  if (meta === void 0) {
    meta = bases[0].__metaclass__;
  }
  return meta.__new__(meta, name, bases, attribs);
}
__envir__.executor_name = __envir__.transpiler_name;
function __kwargtrans__(anObject) {
  anObject.__kwargtrans__ = null;
  anObject.constructor = Object;
  return anObject;
}
function __setproperty__(anObject, name, descriptor) {
  if (!anObject.hasOwnProperty(name)) {
    Object.defineProperty(anObject, name, descriptor);
  }
}
function __in__(element, container) {
  if (container === void 0 || container === null) {
    return false;
  }
  if (container.__contains__ instanceof Function) {
    return container.__contains__(element);
  } else {
    return container.indexOf ? container.indexOf(element) > -1 : container.hasOwnProperty(element);
  }
}
function __specialattrib__(attrib) {
  return attrib.startswith("__") && attrib.endswith("__") || attrib == "constructor" || attrib.startswith("py_");
}
function len(anObject) {
  if (anObject === void 0 || anObject === null) {
    return 0;
  }
  if (anObject.__len__ instanceof Function) {
    return anObject.__len__();
  }
  if (anObject.length !== void 0) {
    return anObject.length;
  }
  var length = 0;
  for (var attr in anObject) {
    if (!__specialattrib__(attr)) {
      length++;
    }
  }
  return length;
}
function __t__(target) {
  return target === void 0 || target === null ? false : ["boolean", "number"].indexOf(typeof target) >= 0 ? target : target.__bool__ instanceof Function ? target.__bool__() ? target : false : target.__len__ instanceof Function ? target.__len__() !== 0 ? target : false : target instanceof Function ? target : len(target) !== 0 ? target : false;
}
function float(any2) {
  if (any2 == "inf") {
    return Infinity;
  } else if (any2 == "-inf") {
    return -Infinity;
  } else if (any2 == "nan") {
    return NaN;
  } else if (isNaN(parseFloat(any2))) {
    if (any2 === false) {
      return 0;
    } else if (any2 === true) {
      return 1;
    } else {
      throw ValueError("could not convert string to float: '" + str(any2) + "'", new Error());
    }
  } else {
    return +any2;
  }
}
float.__name__ = "float";
float.__bases__ = [object];
function int(any2) {
  return float(any2) | 0;
}
int.__name__ = "int";
int.__bases__ = [object];
function bool(any2) {
  return !!__t__(any2);
}
bool.__name__ = "bool";
bool.__bases__ = [int];
function py_typeof(anObject) {
  var aType = typeof anObject;
  if (aType == "object") {
    try {
      return "__class__" in anObject ? anObject.__class__ : object;
    } catch (exception) {
      return aType;
    }
  } else {
    return aType == "boolean" ? bool : aType == "string" ? str : aType == "number" ? anObject % 1 == 0 ? int : float : null;
  }
}
function issubclass(aClass, classinfo) {
  if (classinfo instanceof Array) {
    for (let aClass22 of classinfo) {
      if (issubclass(aClass, aClass22)) {
        return true;
      }
    }
    return false;
  }
  try {
    var aClass2 = aClass;
    if (aClass2 == classinfo) {
      return true;
    } else {
      var bases = [].slice.call(aClass2.__bases__);
      while (bases.length) {
        aClass2 = bases.shift();
        if (aClass2 == classinfo) {
          return true;
        }
        if (aClass2.__bases__.length) {
          bases = [].slice.call(aClass2.__bases__).concat(bases);
        }
      }
      return false;
    }
  } catch (exception) {
    return aClass == classinfo || classinfo == object;
  }
}
function isinstance(anObject, classinfo) {
  try {
    return "__class__" in anObject ? issubclass(anObject.__class__, classinfo) : issubclass(py_typeof(anObject), classinfo);
  } catch (exception) {
    return issubclass(py_typeof(anObject), classinfo);
  }
}
function repr(anObject) {
  try {
    return anObject.__repr__();
  } catch (exception) {
    try {
      return anObject.__str__();
    } catch (exception2) {
      try {
        if (anObject == null) {
          return "None";
        } else if (anObject.constructor == Object) {
          var result = "{";
          var comma = false;
          for (var attrib in anObject) {
            if (!__specialattrib__(attrib)) {
              if (attrib.isnumeric()) {
                var attribRepr = attrib;
              } else {
                var attribRepr = "'" + attrib + "'";
              }
              if (comma) {
                result += ", ";
              } else {
                comma = true;
              }
              result += attribRepr + ": " + repr(anObject[attrib]);
            }
          }
          result += "}";
          return result;
        } else {
          return typeof anObject == "boolean" ? anObject.toString().capitalize() : anObject.toString();
        }
      } catch (exception3) {
        return "<object of type: " + typeof anObject + ">";
      }
    }
  }
}
function min_max(f_compare, ...args) {
  let dflt = void 0;
  function key(x) {
    return x;
  }
  if (args.length > 0) {
    if (args[args.length - 1] && args[args.length - 1].hasOwnProperty("__kwargtrans__")) {
      const kwargs = args[args.length - 1];
      args = args.slice(0, -1);
      if (kwargs.hasOwnProperty("py_default")) dflt = kwargs["py_default"];
      if (kwargs.hasOwnProperty("key")) key = kwargs["key"];
      if (Object.prototype.toString.call(key) !== "[object Function]") throw TypeError("object is not callable", new Error());
    }
  }
  if (args.length === 0) throw TypeError("expected at least 1 argument, got 0", new Error());
  if (args.length > 1 && dflt !== void 0) throw TypeError("Cannot specify a default with multiple positional arguments", new Error());
  if (args.length === 1) {
    if (Object.prototype.toString.call(args[0]) !== "[object Array]") throw TypeError("object is not iterable", new Error());
    args = args[0];
  }
  if (args.length === 0) {
    if (dflt === void 0) throw ValueError("arg is an empty sequence", new Error());
    return dflt;
  }
  return args.reduce((max_val, cur_val) => f_compare(key(cur_val), key(max_val)) ? cur_val : max_val);
}
function max(...args) {
  return min_max(function(a, b) {
    return a > b;
  }, ...args);
}
function min(...args) {
  return min_max(function(a, b) {
    return a < b;
  }, ...args);
}
var abs = Math.abs;
function __PyIterator__(iterable) {
  this.iterable = iterable;
  this.index = 0;
  this.__len__ = function() {
    return iterable.length;
  };
}
__PyIterator__.prototype.__next__ = function() {
  if (this.index < this.iterable.length) {
    return this.iterable[this.index++];
  } else {
    throw StopIteration(new Error());
  }
};
function __JsIterator__(iterable) {
  this.iterable = iterable;
  this.index = 0;
}
__JsIterator__.prototype.next = function() {
  if (this.index < this.iterable.py_keys.length) {
    return { value: this.index++, done: false };
  } else {
    return { value: void 0, done: true };
  }
};
function sum(iterable) {
  let result = 0;
  for (let item of iterable) {
    result += item;
  }
  return result;
}
function* __enumerate__(iterable, start = 0) {
  if (start.hasOwnProperty("__kwargtrans__")) {
    start = start["start"];
  }
  let n = start;
  for (const item of iterable) {
    yield [n, item];
    n += 1;
  }
}
var py_enumerate = __enumerate__;
function list(iterable) {
  let instance = iterable ? Array.from(iterable) : [];
  return instance;
}
Array.prototype.__class__ = list;
list.__name__ = "list";
list.__bases__ = [object];
Array.prototype.__iter__ = function() {
  return new __PyIterator__(this);
};
Array.prototype.__getslice__ = function(start, stop, step) {
  if (step === null) {
    step = 1;
  }
  if (start === null) {
    start = step < 0 ? -1 : 0;
  }
  if (start < 0) {
    start = Math.max(this.length + start, 0);
  } else if (start > this.length || start === this.length && step < 0) {
    start = this.length > 0 ? this.length - 1 : 0;
  }
  if (stop === null) {
    stop = step < 0 && this.length > 0 ? -1 : this.length;
  } else if (stop < 0) {
    stop = Math.max(this.length + stop, step < 0 && this.length > 0 ? -1 : 0);
  } else if (stop > this.length) {
    stop = this.length;
  }
  if (step === 1) {
    return Array.prototype.slice.call(this, start, stop);
  }
  let result = list([]);
  if (step > 0) {
    for (let index = start; index < stop; index += step) {
      result.push(this[index]);
    }
  } else if (step < 0) {
    for (let index = start; index > stop; index += step) {
      result.push(this[index]);
    }
  } else {
    throw ValueError("slice step cannot be zero", new Error());
  }
  return result;
};
Array.prototype.__setslice__ = function(start, stop, step, source) {
  if (step === null) {
    step = 1;
  }
  if (start === null) {
    start = step < 0 ? -1 : 0;
  }
  if (start < 0) {
    start = Math.max(this.length + start, 0);
  } else if (start > this.length || start === this.length && step < 0) {
    start = this.length > 0 ? this.length - 1 : 0;
  }
  if (stop === null) {
    stop = step < 0 && this.length > 0 ? -1 : this.length;
  } else if (stop < 0) {
    stop = Math.max(this.length + stop, step < 0 && this.length > 0 ? -1 : 0);
  } else if (stop > this.length) {
    stop = this.length;
  }
  if (step === 1) {
    Array.prototype.splice.apply(this, [start, stop - start].concat(Array.from(source)));
  } else {
    const seq_len = Math.ceil((stop - start) / step);
    if ((source.length > 0 || seq_len > 0) && seq_len !== source.length) {
      throw ValueError("attempt to assign sequence of size " + source.length + " to extended slice of size " + seq_len, new Error());
    }
    let sourceIndex = 0;
    if (step > 0) {
      for (let targetIndex = start; targetIndex < stop; targetIndex += step) {
        this[targetIndex] = source[sourceIndex++];
      }
    } else if (step < 0) {
      for (let targetIndex = start; targetIndex > stop; targetIndex += step) {
        this[targetIndex] = source[sourceIndex++];
      }
    } else {
      throw ValueError("slice step cannot be zero", new Error());
    }
  }
};
Array.prototype.__repr__ = function() {
  if (this.__class__ == set && !this.length) {
    return "set()";
  }
  let result = !this.__class__ || this.__class__ == list ? "[" : this.__class__ == tuple ? "(" : "{";
  for (let index = 0; index < this.length; index++) {
    if (index) {
      result += ", ";
    }
    result += repr(this[index]);
  }
  if (this.__class__ == tuple && this.length == 1) {
    result += ",";
  }
  result += !this.__class__ || this.__class__ == list ? "]" : this.__class__ == tuple ? ")" : "}";
  ;
  return result;
};
Array.prototype.__str__ = Array.prototype.__repr__;
Array.prototype.append = function(element) {
  this.push(element);
};
Array.prototype.py_clear = function() {
  this.length = 0;
};
Array.prototype.py_copy = function() {
  return this.slice();
};
Array.prototype.extend = function(aList) {
  this.push.apply(this, aList);
};
Array.prototype.insert = function(index, element) {
  this.splice(index, 0, element);
};
Array.prototype.remove = function(element) {
  let index = this.indexOf(element);
  if (index === -1) {
    throw ValueError("list.remove(x): x not in list", new Error());
  }
  this.splice(index, 1);
};
Array.prototype.index = function(element) {
  return this.indexOf(element);
};
Array.prototype.py_pop = function(index) {
  if (this.length === 0) {
    throw IndexError("pop from empty list", new Error());
  }
  if (index === void 0) {
    return this.pop();
  } else {
    const idx = index < 0 ? this.length + index : index;
    if (this[idx] === void 0) {
      throw IndexError("pop index out of range", new Error());
    }
    return this.splice(idx, 1)[0];
  }
};
Array.prototype.py_sort = function() {
  __sort__.apply(null, [this].concat([].slice.apply(arguments)));
};
Array.prototype.__add__ = function(aList) {
  return list(this.concat(aList));
};
Array.prototype.__mul__ = function(scalar) {
  let result = this;
  for (let i = 1; i < scalar; i++) {
    result = result.concat(this);
  }
  return result;
};
Array.prototype.__rmul__ = Array.prototype.__mul__;
function tuple(iterable) {
  let instance = iterable ? [].slice.apply(iterable) : [];
  instance.__class__ = tuple;
  return instance;
}
tuple.__name__ = "tuple";
tuple.__bases__ = [object];
function set(iterable) {
  let instance = [];
  if (iterable) {
    for (let index = 0; index < iterable.length; index++) {
      instance.add(iterable[index]);
    }
  }
  instance.__class__ = set;
  return instance;
}
set.__name__ = "set";
set.__bases__ = [object];
Array.prototype.__bindexOf__ = function(element) {
  element += "";
  let mindex = 0;
  let maxdex = this.length - 1;
  while (mindex <= maxdex) {
    let index = (mindex + maxdex) / 2 | 0;
    let middle = this[index] + "";
    if (middle < element) {
      mindex = index + 1;
    } else if (middle > element) {
      maxdex = index - 1;
    } else {
      return index;
    }
  }
  return -1;
};
Array.prototype.add = function(element) {
  if (this.indexOf(element) == -1) {
    this.push(element);
  }
};
Array.prototype.discard = function(element) {
  var index = this.indexOf(element);
  if (index != -1) {
    this.splice(index, 1);
  }
};
Array.prototype.isdisjoint = function(other) {
  this.sort();
  for (let i = 0; i < other.length; i++) {
    if (this.__bindexOf__(other[i]) != -1) {
      return false;
    }
  }
  return true;
};
Array.prototype.issuperset = function(other) {
  this.sort();
  for (let i = 0; i < other.length; i++) {
    if (this.__bindexOf__(other[i]) == -1) {
      return false;
    }
  }
  return true;
};
Array.prototype.issubset = function(other) {
  return set(other.slice()).issuperset(this);
};
Array.prototype.union = function(other) {
  let result = set(this.slice().sort());
  for (let i = 0; i < other.length; i++) {
    if (result.__bindexOf__(other[i]) == -1) {
      result.push(other[i]);
    }
  }
  return result;
};
Array.prototype.intersection = function(other) {
  this.sort();
  let result = set();
  for (let i = 0; i < other.length; i++) {
    if (this.__bindexOf__(other[i]) != -1) {
      result.push(other[i]);
    }
  }
  return result;
};
Array.prototype.difference = function(other) {
  let sother = set(other.slice().sort());
  let result = set();
  for (let i = 0; i < this.length; i++) {
    if (sother.__bindexOf__(this[i]) == -1) {
      result.push(this[i]);
    }
  }
  return result;
};
Array.prototype.symmetric_difference = function(other) {
  return this.union(other).difference(this.intersection(other));
};
Array.prototype.py_update = function() {
  let updated = [].concat.apply(this.slice(), arguments).sort();
  this.py_clear();
  for (let i = 0; i < updated.length; i++) {
    if (updated[i] != updated[i - 1]) {
      this.push(updated[i]);
    }
  }
};
Array.prototype.__eq__ = function(other) {
  if (this.length != other.length) {
    return false;
  }
  if (this.__class__ == set) {
    this.sort();
    other.sort();
  }
  for (let i = 0; i < this.length; i++) {
    if (this[i] != other[i]) {
      return false;
    }
  }
  return true;
};
Array.prototype.__ne__ = function(other) {
  return !this.__eq__(other);
};
Array.prototype.__le__ = function(other) {
  if (this.__class__ == set) {
    return this.issubset(other);
  } else {
    for (let i = 0; i < this.length; i++) {
      if (this[i] > other[i]) {
        return false;
      } else if (this[i] < other[i]) {
        return true;
      }
    }
    return true;
  }
};
Array.prototype.__ge__ = function(other) {
  if (this.__class__ == set) {
    return this.issuperset(other);
  } else {
    for (let i = 0; i < this.length; i++) {
      if (this[i] < other[i]) {
        return false;
      } else if (this[i] > other[i]) {
        return true;
      }
    }
    return true;
  }
};
Array.prototype.__lt__ = function(other) {
  return this.__class__ == set ? this.issubset(other) && !this.issuperset(other) : !this.__ge__(other);
};
Array.prototype.__gt__ = function(other) {
  return this.__class__ == set ? this.issuperset(other) && !this.issubset(other) : !this.__le__(other);
};
Uint8Array.prototype.__add__ = function(aBytes) {
  let result = new Uint8Array(this.length + aBytes.length);
  result.set(this);
  result.set(aBytes, this.length);
  return result;
};
Uint8Array.prototype.__mul__ = function(scalar) {
  let result = new Uint8Array(scalar * this.length);
  for (let i = 0; i < scalar; i++) {
    result.set(this, i * this.length);
  }
  return result;
};
Uint8Array.prototype.__rmul__ = Uint8Array.prototype.__mul__;
function str(stringable) {
  if (typeof stringable === "number")
    return stringable.toString();
  else {
    try {
      return stringable.__str__();
    } catch (exception) {
      try {
        return repr(stringable);
      } catch (exception2) {
        return String(stringable);
      }
    }
  }
}
String.prototype.__class__ = str;
str.__name__ = "str";
str.__bases__ = [object];
String.prototype.__iter__ = function() {
  new __PyIterator__(this);
};
String.prototype.__repr__ = function() {
  return (this.indexOf("'") == -1 ? "'" + this + "'" : '"' + this + '"').py_replace("	", "\\t").py_replace("\n", "\\n");
};
String.prototype.__str__ = function() {
  return this;
};
String.prototype.capitalize = function() {
  return this.charAt(0).toUpperCase() + this.slice(1);
};
String.prototype.endswith = function(suffix, start = 0, end) {
  if (end === void 0) {
    end = this.length;
  }
  const str2 = this.slice(start, end);
  if (suffix instanceof Array) {
    for (var i = 0; i < suffix.length; i++) {
      if (str2.slice(-suffix[i].length) === suffix[i])
        return true;
    }
  } else
    return suffix === "" || str2.slice(-suffix.length) === suffix;
  return false;
};
String.prototype.find = function(sub, start) {
  return this.indexOf(sub, start);
};
String.prototype.__getslice__ = function(start, stop, step) {
  if (step === null) {
    step = 1;
  }
  if (start === null) {
    start = step < 0 ? -1 : 0;
  }
  if (start < 0) {
    start = Math.max(this.length + start, 0);
  } else if (start > this.length) {
    start = this.length > 0 ? this.length + (step < 0 ? -1 : 0) : 0;
  }
  if (stop === null) {
    stop = step < 0 && this.length > 0 ? -1 : this.length;
  } else if (stop < 0) {
    stop = Math.max(this.length + stop, step < 0 && this.length > 0 ? -1 : 0);
  } else if (stop > this.length) {
    stop = this.length;
  }
  if (step === 1) {
    return this.substring(start, start > stop ? start : stop);
  }
  let result = "";
  if (step > 0) {
    for (var index = start; index < stop; index += step) {
      result = result.concat(this.charAt(index));
    }
  } else if (step < 0) {
    for (var index = start; index > stop; index += step) {
      result = result.concat(this.charAt(index));
    }
  } else {
    throw ValueError("slice step cannot be zero", new Error());
  }
  return result;
};
__setproperty__(String.prototype, "format", {
  get: function() {
    return __get__(this, function(self) {
      var args = tuple([].slice.apply(arguments).slice(1));
      var autoIndex = 0;
      return self.replace(/\{(\w*)\}/g, function(match, key) {
        if (key == "") {
          key = autoIndex++;
        }
        if (key == +key) {
          return args[key] === void 0 ? match : str(args[key]);
        } else {
          for (var index = 0; index < args.length; index++) {
            if (typeof args[index] == "object" && args[index][key] !== void 0) {
              return str(args[index][key]);
            }
          }
          return match;
        }
      });
    });
  },
  enumerable: true
});
String.prototype.isalnum = function() {
  return /^[0-9a-zA-Z]{1,}$/.test(this);
};
String.prototype.isalpha = function() {
  return /^[a-zA-Z]{1,}$/.test(this);
};
String.prototype.isdecimal = function() {
  return /^[0-9]{1,}$/.test(this);
};
String.prototype.isdigit = function() {
  return this.isdecimal();
};
String.prototype.islower = function() {
  return /^[a-z]{1,}$/.test(this);
};
String.prototype.isupper = function() {
  return /^[A-Z]{1,}$/.test(this);
};
String.prototype.isspace = function() {
  return /^[\s]{1,}$/.test(this);
};
String.prototype.isnumeric = function() {
  return !isNaN(parseFloat(this)) && isFinite(this);
};
String.prototype.join = function(strings) {
  strings = Array.from(strings);
  return strings.join(this);
};
String.prototype.lower = function() {
  return this.toLowerCase();
};
String.prototype.py_replace = function(old, aNew, maxreplace) {
  if (maxreplace === void 0 || maxreplace < 0) {
    return this.split(old).join(aNew);
  } else if (maxreplace === 0) {
    return this;
  } else {
    const pre = this.split(old, maxreplace).join(aNew);
    const rest = this.slice(this.split(old, maxreplace).join(old).length + 1);
    return pre.concat(rest.length > 0 ? aNew : "", rest);
  }
};
String.prototype.lstrip = function() {
  return this.replace(/^\s*/g, "");
};
String.prototype.rfind = function(sub, start) {
  return this.lastIndexOf(sub, start);
};
String.prototype.rsplit = function(sep, maxsplit) {
  if (sep == void 0 || sep == null) {
    sep = /\s+/;
    var stripped = this.strip();
  } else {
    var stripped = this;
  }
  if (maxsplit == void 0 || maxsplit == -1) {
    return stripped.split(sep);
  } else {
    var result = stripped.split(sep);
    if (maxsplit < result.length) {
      var maxrsplit = result.length - maxsplit;
      return [result.slice(0, maxrsplit).join(sep)].concat(result.slice(maxrsplit));
    } else {
      return result;
    }
  }
};
String.prototype.rstrip = function() {
  return this.replace(/\s*$/g, "");
};
String.prototype.py_split = function(sep, maxsplit) {
  if (sep == void 0 || sep == null) {
    sep = /\s+/;
    var stripped = this.strip();
  } else {
    var stripped = this;
  }
  if (maxsplit == void 0 || maxsplit == -1) {
    return stripped.split(sep);
  } else {
    var result = stripped.split(sep);
    if (maxsplit < result.length) {
      return result.slice(0, maxsplit).concat([result.slice(maxsplit).join(sep)]);
    } else {
      return result;
    }
  }
};
String.prototype.splitlines = function(keepends) {
  if (this.length === 0) {
    return [];
  }
  if (keepends === void 0 || keepends === null || keepends === false) {
    return this.trimEnd().split(/\r?\n|\r|\n/g);
  } else {
    return this.split(/(?<=\n)(?=\n)|(?<=[\r\n])(?=[^\r\n])/g);
  }
};
String.prototype.startswith = function(prefix, start = 0, end) {
  if (end === void 0) {
    end = this.length;
  }
  const str2 = this.slice(start, end);
  if (prefix instanceof Array) {
    for (let i = 0; i < prefix.length; i++) {
      if (str2.indexOf(prefix[i]) === 0)
        return true;
    }
  } else {
    return str2.indexOf(prefix) === 0;
  }
  return false;
};
String.prototype.strip = function() {
  return this.trim();
};
String.prototype.upper = function() {
  return this.toUpperCase();
};
String.prototype.__mul__ = function(scalar) {
  var result = "";
  for (var i = 0; i < scalar; i++) {
    result = result + this;
  }
  return result;
};
String.prototype.__rmul__ = String.prototype.__mul__;
function __contains__(element) {
  return this.hasOwnProperty(element);
}
function __keys__() {
  var keys = [];
  for (var attrib in this) {
    if (!__specialattrib__(attrib)) {
      keys.push(attrib);
    }
  }
  return keys;
}
function __items__() {
  var items = [];
  for (var attrib in this) {
    if (!__specialattrib__(attrib)) {
      items.push([attrib, this[attrib]]);
    }
  }
  return items;
}
function __del__(key) {
  delete this[key];
}
function __clear__() {
  for (var attrib in this) {
    delete this[attrib];
  }
}
function __getdefault__(aKey, aDefault) {
  var result = this[aKey];
  if (result === void 0) {
    result = this["py_" + aKey];
  }
  return result === void 0 ? aDefault === void 0 ? null : aDefault : result;
}
function __setdefault__(aKey, aDefault) {
  var result = this[aKey];
  if (result !== void 0) {
    return result;
  }
  var val = aDefault === void 0 ? null : aDefault;
  this[aKey] = val;
  return val;
}
function __pop__(aKey, aDefault) {
  var result = this[aKey];
  if (result !== void 0) {
    delete this[aKey];
    return result;
  } else {
    if (aDefault === void 0) {
      throw KeyError(aKey, new Error());
    }
  }
  return aDefault;
}
function __popitem__() {
  const aKeys = Object.keys(this);
  if (aKeys.length === 0) {
    throw KeyError("popitem(): dictionary is empty", new Error());
  }
  const aKey = aKeys[aKeys.length - 1];
  const result = tuple([aKey, this[aKey]]);
  delete this[aKey];
  return result;
}
function __update__(aDict) {
  for (var aKey in aDict) {
    this[aKey] = aDict[aKey];
  }
}
function __copy__() {
  let dNew = {};
  for (let attrib in this) {
    dNew[attrib] = this[attrib];
  }
  return dict(dNew);
}
function __fromkeys__(iterable, defVal) {
  if (iterable === void 0) {
    throw TypeError("fromkeys expected at least 1 argument, got 0");
  }
  if (!["[object Array]", "[object String]"].includes(Object.prototype.toString.call(iterable))) {
    throw TypeError("object is not iterable", new Error());
  }
  if (defVal === void 0) defVal = null;
  let dNew = {};
  for (let idx = 0; idx < iterable.length; idx++) {
    dNew[iterable[idx]] = defVal;
  }
  return dict(dNew);
}
function __values__() {
  var values = [];
  for (var attrib in this) {
    if (!__specialattrib__(attrib)) {
      values.push(this[attrib]);
    }
  }
  return values;
}
function __dgetitem__(aKey) {
  return this[aKey];
}
function __dsetitem__(aKey, aValue) {
  this[aKey] = aValue;
}
function dict(objectOrPairs) {
  let instance = {};
  if (!objectOrPairs || objectOrPairs instanceof Array) {
    if (objectOrPairs) {
      for (let index = 0; index < objectOrPairs.length; index++) {
        const pair = objectOrPairs[index];
        if (!(pair instanceof Array) || pair.length !== 2) {
          throw ValueError(
            "dict update sequence element #" + index + " has length " + pair.length + "; 2 is required",
            new Error()
          );
        }
        const key = pair[0];
        let val = pair[1];
        if (!(objectOrPairs instanceof Array) && objectOrPairs instanceof Object) {
          if (!isinstance(objectOrPairs, dict)) {
            val = dict(val);
          }
        }
        instance[key] = val;
      }
    }
  } else {
    if (isinstance(objectOrPairs, dict)) {
      const aKeys = objectOrPairs.py_keys();
      for (let index = 0; index < aKeys.length; index++) {
        const key = aKeys[index];
        instance[key] = objectOrPairs[key];
      }
    } else if (objectOrPairs instanceof Object) {
      instance = objectOrPairs;
    } else {
      throw ValueError("Invalid type of object for dict creation", new Error());
    }
  }
  __setproperty__(instance, "__class__", { value: dict, enumerable: false, writable: true });
  __setproperty__(instance, "__contains__", { value: __contains__, enumerable: false });
  __setproperty__(instance, "py_keys", { value: __keys__, enumerable: false });
  __setproperty__(instance, "__iter__", { value: function() {
    new __PyIterator__(this.py_keys());
  }, enumerable: false });
  __setproperty__(instance, Symbol.iterator, { value: function() {
    new __JsIterator__(this.py_keys());
  }, enumerable: false });
  __setproperty__(instance, "py_items", { value: __items__, enumerable: false });
  __setproperty__(instance, "py_del", { value: __del__, enumerable: false });
  __setproperty__(instance, "py_clear", { value: __clear__, enumerable: false });
  __setproperty__(instance, "py_get", { value: __getdefault__, enumerable: false });
  __setproperty__(instance, "py_setdefault", { value: __setdefault__, enumerable: false });
  __setproperty__(instance, "py_pop", { value: __pop__, enumerable: false });
  __setproperty__(instance, "py_popitem", { value: __popitem__, enumerable: false });
  __setproperty__(instance, "py_update", { value: __update__, enumerable: false });
  __setproperty__(instance, "py_copy", { value: __copy__, enumerable: false });
  __setproperty__(instance, "py_values", { value: __values__, enumerable: false });
  __setproperty__(instance, "py_fromkeys", { value: __fromkeys__, enumerable: false });
  __setproperty__(instance, "__getitem__", { value: __dgetitem__, enumerable: false });
  __setproperty__(instance, "__setitem__", { value: __dsetitem__, enumerable: false });
  return instance;
}
dict.__name__ = "dict";
dict.__bases__ = [object];
dict.py_fromkeys = __fromkeys__;
function __setdoc__(docString) {
  this.__doc__ = docString;
  return this;
}
__setproperty__(Function.prototype, "__setdoc__", { value: __setdoc__, enumerable: false });
function __mod__(a, b) {
  if (typeof a == "object" && "__mod__" in a) {
    return a.__mod__(b);
  } else if (typeof b == "object" && "__rmod__" in b) {
    return b.__rmod__(a);
  } else {
    return (a % b + b) % b;
  }
}
var BaseException = __class__("BaseException", [object], {
  __module__: __name__
});
var Exception = __class__("Exception", [BaseException], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self) {
      var kwargs = dict();
      if (arguments.length) {
        var __ilastarg0__ = arguments.length - 1;
        if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__ = arguments[__ilastarg0__--];
          for (var __attrib0__ in __allkwargs0__) {
            switch (__attrib0__) {
              case "self":
                var self = __allkwargs0__[__attrib0__];
                break;
              default:
                kwargs[__attrib0__] = __allkwargs0__[__attrib0__];
            }
          }
          delete kwargs.__kwargtrans__;
        }
        var args = tuple([].slice.apply(arguments).slice(1, __ilastarg0__ + 1));
      } else {
        var args = tuple();
      }
      self.__args__ = args;
      if (kwargs.error != null) {
        self.stack = kwargs.error.stack;
      } else if (Error) {
        self.stack = new Error().stack;
      } else {
        self.stack = "No stack trace available";
      }
    });
  },
  get __repr__() {
    return __get__(this, function(self) {
      if (len(self.__args__) > 1) {
        return "{}{}".format(self.__class__.__name__, repr(tuple(self.__args__)));
      } else if (len(self.__args__)) {
        return "{}({})".format(self.__class__.__name__, repr(self.__args__[0]));
      } else {
        return "{}()".format(self.__class__.__name__);
      }
    });
  },
  get __str__() {
    return __get__(this, function(self) {
      if (len(self.__args__) > 1) {
        return str(tuple(self.__args__));
      } else if (len(self.__args__)) {
        return str(self.__args__[0]);
      } else {
        return "";
      }
    });
  }
});
var IterableError = __class__("IterableError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, error) {
      Exception.__init__(self, "Can't iterate over non-iterable", __kwargtrans__({ error }));
    });
  }
});
var StopIteration = __class__("StopIteration", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, error) {
      Exception.__init__(self, "Iterator exhausted", __kwargtrans__({ error }));
    });
  }
});
var ValueError = __class__("ValueError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var KeyError = __class__("KeyError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var AssertionError = __class__("AssertionError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      if (message) {
        Exception.__init__(self, message, __kwargtrans__({ error }));
      } else {
        Exception.__init__(self, __kwargtrans__({ error }));
      }
    });
  }
});
var NotImplementedError = __class__("NotImplementedError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var IndexError = __class__("IndexError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var AttributeError = __class__("AttributeError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var py_TypeError = __class__("py_TypeError", [Exception], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self, message, error) {
      Exception.__init__(self, message, __kwargtrans__({ error }));
    });
  }
});
var Warning = __class__("Warning", [Exception], {
  __module__: __name__
});
var UserWarning = __class__("UserWarning", [Warning], {
  __module__: __name__
});
var DeprecationWarning = __class__("DeprecationWarning", [Warning], {
  __module__: __name__
});
var RuntimeWarning = __class__("RuntimeWarning", [Warning], {
  __module__: __name__
});
var _sort = function(iterable, key, reverse) {
  if (typeof key == "undefined" || key != null && key.hasOwnProperty("__kwargtrans__")) {
    ;
    var key = null;
  }
  ;
  if (typeof reverse == "undefined" || reverse != null && reverse.hasOwnProperty("__kwargtrans__")) {
    ;
    var reverse = false;
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "iterable":
            var iterable = __allkwargs0__[__attrib0__];
            break;
          case "key":
            var key = __allkwargs0__[__attrib0__];
            break;
          case "reverse":
            var reverse = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (key) {
    iterable.sort((function __lambda__(a, b) {
      if (arguments.length) {
        var __ilastarg0__2 = arguments.length - 1;
        if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__2 = arguments[__ilastarg0__2--];
          for (var __attrib0__2 in __allkwargs0__2) {
            switch (__attrib0__2) {
              case "a":
                var a = __allkwargs0__2[__attrib0__2];
                break;
              case "b":
                var b = __allkwargs0__2[__attrib0__2];
                break;
            }
          }
        }
      } else {
      }
      return key(a) < key(b) ? -1 : 1;
    }));
  } else {
    iterable.sort((function __lambda__(a, b) {
      if (arguments.length) {
        var __ilastarg0__2 = arguments.length - 1;
        if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__2 = arguments[__ilastarg0__2--];
          for (var __attrib0__2 in __allkwargs0__2) {
            switch (__attrib0__2) {
              case "a":
                var a = __allkwargs0__2[__attrib0__2];
                break;
              case "b":
                var b = __allkwargs0__2[__attrib0__2];
                break;
            }
          }
        }
      } else {
      }
      return a < b ? -1 : 1;
    }));
  }
  if (reverse) {
    iterable.reverse();
  }
};
var sorted = function(iterable) {
  var key = null;
  var reverse = false;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "iterable":
            var iterable = __allkwargs0__[__attrib0__];
            break;
          case "key":
            var key = __allkwargs0__[__attrib0__];
            break;
          case "reverse":
            var reverse = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (py_typeof(iterable) == dict) {
    var result = py_copy(iterable.py_keys());
  } else {
    var result = py_copy(iterable);
  }
  _sort(result, key, reverse);
  return result;
};
var __sort__ = function(iterable) {
  var key = null;
  var reverse = false;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "iterable":
            var iterable = __allkwargs0__[__attrib0__];
            break;
          case "key":
            var key = __allkwargs0__[__attrib0__];
            break;
          case "reverse":
            var reverse = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  _sort(iterable, key, reverse);
};
var __Terminal__ = __class__("__Terminal__", [object], {
  __module__: __name__,
  get __init__() {
    return __get__(this, function(self) {
      self.buffer = "";
      try {
        self.element = document.getElementById("__terminal__");
      } catch (__except0__) {
        self.element = null;
      }
      if (self.element) {
        self.element.style.overflowX = "auto";
        self.element.style.boxSizing = "border-box";
        self.element.style.padding = "5px";
        self.element.innerHTML = "_";
      }
    });
  },
  get print() {
    return __get__(this, function(self) {
      var sep = " ";
      var end = "\n";
      if (arguments.length) {
        var __ilastarg0__ = arguments.length - 1;
        if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__ = arguments[__ilastarg0__--];
          for (var __attrib0__ in __allkwargs0__) {
            switch (__attrib0__) {
              case "self":
                var self = __allkwargs0__[__attrib0__];
                break;
              case "sep":
                var sep = __allkwargs0__[__attrib0__];
                break;
              case "end":
                var end = __allkwargs0__[__attrib0__];
                break;
            }
          }
        }
        var args = tuple([].slice.apply(arguments).slice(1, __ilastarg0__ + 1));
      } else {
        var args = tuple();
      }
      self.buffer = "{}{}{}".format(self.buffer, sep.join((function() {
        var __accu0__ = [];
        for (var arg of args) {
          __accu0__.append(str(arg));
        }
        return __accu0__;
      })()), end).__getslice__(-4096, null, 1);
      if (self.element) {
        self.element.innerHTML = self.buffer.py_replace("\n", "<br>").py_replace(" ", "&nbsp");
        self.element.scrollTop = self.element.scrollHeight;
      } else {
        console.log(sep.join((function() {
          var __accu0__ = [];
          for (var arg of args) {
            __accu0__.append(str(arg));
          }
          return __accu0__;
        })()));
      }
    });
  },
  get input() {
    return __get__(this, function(self, question) {
      if (arguments.length) {
        var __ilastarg0__ = arguments.length - 1;
        if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__ = arguments[__ilastarg0__--];
          for (var __attrib0__ in __allkwargs0__) {
            switch (__attrib0__) {
              case "self":
                var self = __allkwargs0__[__attrib0__];
                break;
              case "question":
                var question = __allkwargs0__[__attrib0__];
                break;
            }
          }
        }
      } else {
      }
      self.print("{}".format(question), __kwargtrans__({ end: "" }));
      var answer = window.prompt("\n".join(self.buffer.py_split("\n").__getslice__(-8, null, 1)));
      self.print(answer);
      return answer;
    });
  }
});
var __terminal__ = __Terminal__();
var print = __terminal__.print;
var input = __terminal__.input;

// math.js
var ceil = Math.ceil;

// curve_engine.js
var finite_number = function(value) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "value":
            var value = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  return __t__(isinstance(value, tuple([int, float]))) && __t__(!__t__(isinstance(value, bool))) && abs(value) < float("inf");
};
var make_curve = function(events) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "events":
            var events = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var points = sorted(events, __kwargtrans__({ key: (function __lambda__(event) {
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
          switch (__attrib0__2) {
            case "event":
              var event = __allkwargs0__2[__attrib0__2];
              break;
          }
        }
      }
    } else {
    }
    return event["age"];
  }) }));
  var slopes = [];
  for (var index = 0; index < len(points) - 1; index++) {
    var __left0__ = tuple([points[index], points[index + 1]]);
    var left = __left0__[0];
    var right = __left0__[1];
    slopes.append((right["score"] - left["score"]) / (right["age"] - left["age"]));
  }
  var tangents = [];
  for (var [index, point] of py_enumerate(points)) {
    if (__t__(len(points) == 1)) {
      var tangent = 0;
    } else if (__t__(index == 0)) {
      var tangent = slopes[0];
    } else if (__t__(index == len(points) - 1)) {
      var tangent = slopes[len(slopes) - 1];
    } else {
      var __left0__ = tuple([slopes[index - 1], slopes[index]]);
      var left = __left0__[0];
      var right = __left0__[1];
      if (__t__(left * right <= 0)) {
        var tangent = 0;
      } else {
        var left_width = point["age"] - points[index - 1]["age"];
        var right_width = points[index + 1]["age"] - point["age"];
        var first_weight = 2 * right_width + left_width;
        var second_weight = right_width + 2 * left_width;
        var tangent = (first_weight + second_weight) / (first_weight / left + second_weight / right);
      }
    }
    tangents.append(tangent);
  }
  var sample = function(age) {
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
          switch (__attrib0__2) {
            case "age":
              var age = __allkwargs0__2[__attrib0__2];
              break;
          }
        }
      }
    } else {
    }
    if (__t__(__t__(!__t__(points)) || __t__(age < points[0]["age"]) || age > points[len(points) - 1]["age"])) {
      return null;
    }
    if (__t__(__t__(len(points) == 1) || age == points[0]["age"])) {
      return points[0]["score"];
    }
    var __left0__2 = tuple([1, len(points) - 1]);
    var low = __left0__2[0];
    var high = __left0__2[1];
    while (__t__(low < high)) {
      var middle = Math.floor((low + high) / 2);
      if (__t__(points[middle]["age"] >= age)) {
        var high = middle;
      } else {
        var low = middle + 1;
      }
    }
    var index2 = low;
    var __left0__2 = tuple([points[index2 - 1], points[index2]]);
    var left2 = __left0__2[0];
    var right2 = __left0__2[1];
    if (__t__(age == right2["age"])) {
      return right2["score"];
    }
    var width = right2["age"] - left2["age"];
    var t = (age - left2["age"]) / width;
    var score = (2 * Math.pow(t, 3) - 3 * Math.pow(t, 2) + 1) * left2["score"] + (Math.pow(t, 3) - 2 * Math.pow(t, 2) + t) * width * tangents[index2 - 1] + (-__t__(2) * Math.pow(t, 3) + 3 * Math.pow(t, 2)) * right2["score"] + (Math.pow(t, 3) - Math.pow(t, 2)) * width * tangents[index2];
    var value = __t__(finite_number(score)) ? score : left2["score"] + t * (right2["score"] - left2["score"]);
    return max(0, min(100, value));
  };
  return dict({ "points": points, "sample": sample });
};
var view_range = function(profile, focus) {
  if (typeof focus == "undefined" || focus != null && focus.hasOwnProperty("__kwargtrans__")) {
    ;
    var focus = "youth";
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "profile":
            var profile = __allkwargs0__[__attrib0__];
            break;
          case "focus":
            var focus = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var age = profile["currentAge"];
  if (__t__(focus == "full")) {
    return dict({ "start": 0, "end": max(70, ceil(age / 10) * 10) });
  }
  var start = __t__(__t__(focus == "adult") && age > 20) ? 20 : __t__(age > 10) ? 10 : 0;
  return dict({ "start": start, "end": max(1, age) });
};
var draw_future_scenario = function(rows, age, random) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "rows":
            var rows = __allkwargs0__[__attrib0__];
            break;
          case "age":
            var age = __allkwargs0__[__attrib0__];
            break;
          case "random":
            var random = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (__t__(__t__(!__t__(finite_number(age))) || age >= 70)) {
    return [];
  }
  var rank = random();
  var path = [];
  for (var row of rows) {
    if (__t__(__t__(row["min"] > 70) || row["max"] + 1 <= age)) {
      continue;
    }
    var target = rank * sum(row["shares"]);
    var __left0__ = tuple([0, 3]);
    var threshold = __left0__[0];
    var band = __left0__[1];
    for (var [index, share] of py_enumerate(row["shares"])) {
      threshold += share;
      if (__t__(threshold > target)) {
        var band = index;
        break;
      }
    }
    var next_rank = rank + (random() - 0.5) * 0.62;
    var rank = __t__(next_rank < 0) ? -__t__(next_rank) : __t__(next_rank > 1) ? 2 - next_rank : next_rank;
    path.append(dict({ "label": row["label"], "min": row["min"], "max": row["max"], "band": band }));
  }
  return path;
};
var imagined_events = function(path, latest_age) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "path":
            var path = __allkwargs0__[__attrib0__];
            break;
          case "latest_age":
            var latest_age = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var events = (function() {
    var __accu0__ = [];
    for (var row of path) {
      __accu0__.append(dict({ "age": (max(latest_age, row["min"]) + min(70, row["max"] + 1)) / 2, "score": 12.5 + 25 * row["band"], "expression": "flow", "label": row["label"], "band": row["band"] }));
    }
    return __accu0__;
  })();
  if (__t__(__t__(path) && latest_age < path[0]["min"])) {
    var boundary = dict(events[0]);
    boundary["age"] = path[0]["min"];
    boundary["boundary"] = true;
    events.insert(0, boundary);
  }
  return events;
};

// score_engine.js
var PERSONAL_SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79];
var HISTORY_SCALE = [67, 69, 72, 74, 76, 79, 81, 84];
var CHORDS = [[48, 55, 62, 64], [45, 52, 60, 67], [41, 48, 55, 60], [43, 50, 60, 62], [48, 55, 62, 64], [45, 52, 60, 67], [43, 50, 60, 62], [48, 55, 60, 64]];
var playback_range = function(history, profile, mode, include_future, focus) {
  if (typeof focus == "undefined" || focus != null && focus.hasOwnProperty("__kwargtrans__")) {
    ;
    var focus = "youth";
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "history":
            var history = __allkwargs0__[__attrib0__];
            break;
          case "profile":
            var profile = __allkwargs0__[__attrib0__];
            break;
          case "mode":
            var mode = __allkwargs0__[__attrib0__];
            break;
          case "include_future":
            var include_future = __allkwargs0__[__attrib0__];
            break;
          case "focus":
            var focus = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var view = view_range(profile, focus);
  var history_events = history["events"];
  var history_start = history_events[0]["age"];
  var history_end = history_events[len(history_events) - 1]["age"];
  if (__t__(mode == "history")) {
    if (__t__(focus == "full")) {
      return dict({ "start": history_start, "end": history_end });
    }
    var end = min(view["end"], history_end);
    return dict({ "start": min(view["start"], end), "end": end });
  }
  var events = profile["events"];
  var current_age = profile["currentAge"];
  var first_personal = __t__(len(events)) ? events[0]["age"] : current_age;
  var first = __t__(mode == "personal") ? first_personal : min(history_start, first_personal);
  var start = __t__(focus == "full") ? first : view["start"];
  var end = __t__(__t__(include_future) && mode != "personal") ? max(current_age, history_end) : current_age;
  return dict({ "start": min(start, end), "end": end });
};
var _chord_contains = function(chord, pitch) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "chord":
            var chord = __allkwargs0__[__attrib0__];
            break;
          case "pitch":
            var pitch = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var pitch_class = __mod__(pitch, 12);
  for (var note of chord) {
    if (__t__(__mod__(note, 12) == pitch_class)) {
      return true;
    }
  }
  return false;
};
var _fits_shape = function(shape, first, middle, last) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "shape":
            var shape = __allkwargs0__[__attrib0__];
            break;
          case "first":
            var first = __allkwargs0__[__attrib0__];
            break;
          case "middle":
            var middle = __allkwargs0__[__attrib0__];
            break;
          case "last":
            var last = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (__t__(shape == "rise")) {
    return __t__(first < middle) && middle < last;
  }
  if (__t__(shape == "fall")) {
    return __t__(first > middle) && middle > last;
  }
  if (__t__(shape == "peak")) {
    return __t__(first < middle) && middle > last;
  }
  if (__t__(shape == "dip")) {
    return __t__(first > middle) && middle < last;
  }
  return __t__(first == last) && abs(middle - first) <= 3;
};
var _choose_phrase = function(track, shape, height, chord, previous) {
  if (typeof previous == "undefined" || previous != null && previous.hasOwnProperty("__kwargtrans__")) {
    ;
    var previous = null;
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "track":
            var track = __allkwargs0__[__attrib0__];
            break;
          case "shape":
            var shape = __allkwargs0__[__attrib0__];
            break;
          case "height":
            var height = __allkwargs0__[__attrib0__];
            break;
          case "chord":
            var chord = __allkwargs0__[__attrib0__];
            break;
          case "previous":
            var previous = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var scale = __t__(track == "personal") ? PERSONAL_SCALE : HISTORY_SCALE;
  var center = (__t__(track == "personal") ? 62.5 : 69.5) + 0.105 * height;
  var best = null;
  var best_cost = float("inf");
  for (var first of scale) {
    if (__t__(!__t__(_chord_contains(chord, first)))) {
      continue;
    }
    var leap = __t__(previous === null) ? 0 : max(0, abs(first - previous) - 3) * 0.75;
    for (var middle of scale) {
      var first_step = abs(first - middle);
      if (__t__(first_step > 5)) {
        continue;
      }
      for (var last of scale) {
        var last_step = abs(middle - last);
        if (__t__(__t__(last_step > 5) || !__t__(_fits_shape(shape, first, middle, last)))) {
          continue;
        }
        var distance = abs((first + middle + last) / 3 - center);
        var resolution = __t__(_chord_contains(chord, last)) ? 0 : 2;
        var cost = distance + leap + resolution + 0.09 * (first_step + last_step);
        if (__t__(cost < best_cost)) {
          var best = [first, middle, last];
          var best_cost = cost;
        }
      }
    }
  }
  return best;
};
var _phrase_shape = function(curve, start_age, end_age, events) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "curve":
            var curve = __allkwargs0__[__attrib0__];
            break;
          case "start_age":
            var start_age = __allkwargs0__[__attrib0__];
            break;
          case "end_age":
            var end_age = __allkwargs0__[__attrib0__];
            break;
          case "events":
            var events = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var sample = curve["sample"];
  var start = sample(start_age);
  var end = sample(end_age);
  var center = (start + end) / 2;
  var turn = null;
  var prominence = 0;
  for (var event of events) {
    var above = event["score"] - max(start, end);
    var below = min(start, end) - event["score"];
    if (__t__(max(above, below) > prominence)) {
      var prominence = max(above, below);
      var turn = event;
    }
  }
  if (__t__(__t__(turn !== null) && prominence >= 4)) {
    var shape = __t__(turn["score"] > center) ? "peak" : "dip";
    return dict({ "shape": shape, "height": (center + turn["score"]) / 2, "turn": turn });
  }
  var span = end - start;
  var shape = __t__(span >= 2) ? "rise" : __t__(span <= -__t__(2)) ? "fall" : "level";
  return dict({ "shape": shape, "height": center, "turn": null });
};
var _phrase_rhythm = function(expression, closing) {
  if (typeof closing == "undefined" || closing != null && closing.hasOwnProperty("__kwargtrans__")) {
    ;
    var closing = false;
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "expression":
            var expression = __allkwargs0__[__attrib0__];
            break;
          case "closing":
            var closing = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (__t__(expression == "repeat")) {
    return [[0.3, 0, 0.44], [0.92, 1, 0.44], [1.62, 0, 0.44], [2.28, 1, 0.62]];
  }
  if (__t__(expression == "rest")) {
    return [[0.3, 0, 0.6], [1.55, 1, 0.48], [2.16, 2, 1.04]];
  }
  return [[0.3, 0, 0.6], [1.07, 1, 0.6], [1.85, 2, __t__(closing) ? 1.35 : 1.14]];
};
var _response_rhythm = function(expression) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "expression":
            var expression = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (__t__(expression == "rest")) {
    return [[3.65, 2, 0.33]];
  }
  if (__t__(expression == "repeat")) {
    return [[3.18, 0, 0.3], [3.56, 0, 0.34]];
  }
  return [[3.25, 2, 0.63]];
};
var _beat_length = function(tempo) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "tempo":
            var tempo = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  return 60 / max(40, min(120, tempo));
};
var _fresh_score = function(window2, bars, beat) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "window":
            var window2 = __allkwargs0__[__attrib0__];
            break;
          case "bars":
            var bars = __allkwargs0__[__attrib0__];
            break;
          case "beat":
            var beat = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var notes = [];
  var length = bars * 4 * beat;
  var span = window2["end"] - window2["start"];
  var seconds_per_year = __t__(span > 1e-8) ? length / span : length;
  var age_at = function(time) {
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
          switch (__attrib0__2) {
            case "time":
              var time = __allkwargs0__2[__attrib0__2];
              break;
          }
        }
      }
    } else {
    }
    return min(window2["end"], window2["start"] + time / seconds_per_year);
  };
  var add = function(track, time, midi, beats, velocity, role, age) {
    if (typeof role == "undefined" || role != null && role.hasOwnProperty("__kwargtrans__")) {
      ;
      var role = "melody";
    }
    ;
    if (typeof age == "undefined" || age != null && age.hasOwnProperty("__kwargtrans__")) {
      ;
      var age = null;
    }
    ;
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
          switch (__attrib0__2) {
            case "track":
              var track = __allkwargs0__2[__attrib0__2];
              break;
            case "time":
              var time = __allkwargs0__2[__attrib0__2];
              break;
            case "midi":
              var midi = __allkwargs0__2[__attrib0__2];
              break;
            case "beats":
              var beats = __allkwargs0__2[__attrib0__2];
              break;
            case "velocity":
              var velocity = __allkwargs0__2[__attrib0__2];
              break;
            case "role":
              var role = __allkwargs0__2[__attrib0__2];
              break;
            case "age":
              var age = __allkwargs0__2[__attrib0__2];
              break;
          }
        }
      }
    } else {
    }
    notes.append(dict({ "track": track, "time": time, "age": __t__(age === null) ? age_at(time) : age, "midi": midi, "duration": beats * beat, "velocity": velocity, "role": role }));
  };
  var harmony = function(time, chord, closing) {
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
          switch (__attrib0__2) {
            case "time":
              var time = __allkwargs0__2[__attrib0__2];
              break;
            case "chord":
              var chord = __allkwargs0__2[__attrib0__2];
              break;
            case "closing":
              var closing = __allkwargs0__2[__attrib0__2];
              break;
          }
        }
      }
    } else {
    }
    add("harmony", time, chord[0] - 12, __t__(closing) ? 3.7 : 2.4, 0.32, "bass");
    for (var index = 1; index < len(chord); index++) {
      var offset = index - 1;
      add("harmony", time + (0.4 + offset * 0.53) * beat, chord[index], __t__(closing) ? 2.75 : 1.55, 0.19 - offset * 0.016, "harmony");
    }
  };
  var finish = function() {
    if (arguments.length) {
      var __ilastarg0__2 = arguments.length - 1;
      if (arguments[__ilastarg0__2] && arguments[__ilastarg0__2].hasOwnProperty("__kwargtrans__")) {
        var __allkwargs0__2 = arguments[__ilastarg0__2--];
        for (var __attrib0__2 in __allkwargs0__2) {
        }
      }
    } else {
    }
    add("harmony", length, 48, 1.65, 0.24, "cadence");
    add("harmony", length + 0.04 * beat, 60, 1.5, 0.16, "cadence");
    notes.py_sort(__kwargtrans__({ key: (function __lambda__(note) {
      if (arguments.length) {
        var __ilastarg0__3 = arguments.length - 1;
        if (arguments[__ilastarg0__3] && arguments[__ilastarg0__3].hasOwnProperty("__kwargtrans__")) {
          var __allkwargs0__3 = arguments[__ilastarg0__3--];
          for (var __attrib0__3 in __allkwargs0__3) {
            switch (__attrib0__3) {
              case "note":
                var note = __allkwargs0__3[__attrib0__3];
                break;
            }
          }
        }
      } else {
      }
      return note["time"];
    }) }));
    var melodic_notes = len((function() {
      var __accu0__ = [];
      for (var note of notes) {
        if (__t__(note["role"] == "melody")) {
          __accu0__.append(note);
        }
      }
      return __accu0__;
    })());
    return dict({ "start": window2["start"], "end": window2["end"], "bars": bars, "notes": notes, "secondsPerYear": seconds_per_year, "duration": length + 2.8, "melodicNotes": melodic_notes });
  };
  return dict({ "age_at": age_at, "add": add, "harmony": harmony, "finish": finish, "seconds_per_year": seconds_per_year });
};
var _short_passage = function(track, event, phrase, beat) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "track":
            var track = __allkwargs0__[__attrib0__];
            break;
          case "event":
            var event = __allkwargs0__[__attrib0__];
            break;
          case "phrase":
            var phrase = __allkwargs0__[__attrib0__];
            break;
          case "beat":
            var beat = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var chord = CHORDS[0];
  var age = event["age"];
  var score = _fresh_score(dict({ "start": age, "end": age }), 2, beat);
  var pitches = _choose_phrase(track, phrase["shape"], phrase["height"], chord);
  score["harmony"](0, chord, false);
  var expression = event.py_get("expression");
  for (var [offset, index, duration] of _phrase_rhythm(expression, true)) {
    var velocity = __t__(__t__(expression == "accent") && index == 0) ? 0.76 : 0.56;
    score["add"](track, offset * beat, pitches[index], duration, velocity);
  }
  score["harmony"](4 * beat, CHORDS[len(CHORDS) - 1], true);
  return score["finish"]();
};
var _history_anchors = function(history) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "history":
            var history = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var anchors = history.py_get("anchors");
  return __t__(anchors === null) ? history["events"] : anchors;
};
var compose_passage = function(history, profile, track, event, tempo) {
  if (typeof tempo == "undefined" || tempo != null && tempo.hasOwnProperty("__kwargtrans__")) {
    ;
    var tempo = 72;
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "history":
            var history = __allkwargs0__[__attrib0__];
            break;
          case "profile":
            var profile = __allkwargs0__[__attrib0__];
            break;
          case "track":
            var track = __allkwargs0__[__attrib0__];
            break;
          case "event":
            var event = __allkwargs0__[__attrib0__];
            break;
          case "tempo":
            var tempo = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var events = __t__(track == "personal") ? profile["events"] : _history_anchors(history);
  var curve = make_curve(events);
  var age = event["age"];
  var start = max(events[0]["age"], age - 1);
  var end = min(events[len(events) - 1]["age"], age + 1);
  if (__t__(__t__(start <= age) && end >= age)) {
    var interior = (function() {
      var __accu0__ = [];
      for (var point of events) {
        if (__t__(__t__(point["age"] > start) && point["age"] < end)) {
          __accu0__.append(point);
        }
      }
      return __accu0__;
    })();
    var phrase = _phrase_shape(curve, start, end, interior);
  } else {
    var phrase = dict({ "shape": "level" });
  }
  phrase["height"] = event["score"];
  return _short_passage(track, event, phrase, _beat_length(tempo));
};
var _bar_part = function(track, bar_start, bar_end, closing) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "track":
            var track = __allkwargs0__[__attrib0__];
            break;
          case "bar_start":
            var bar_start = __allkwargs0__[__attrib0__];
            break;
          case "bar_end":
            var bar_end = __allkwargs0__[__attrib0__];
            break;
          case "closing":
            var closing = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var events = track["events"];
  var start = max(bar_start, events[0]["age"]);
  var end = min(bar_end, events[len(events) - 1]["age"]);
  if (__t__(__t__(start > end) || __t__(start == bar_end) && !__t__(closing))) {
    return null;
  }
  var inside = (function() {
    var __accu0__ = [];
    for (var event2 of events) {
      if (__t__(__t__(start <= event2["age"] && event2["age"] <= end) && (__t__(event2["age"] < bar_end) || __t__(closing) && event2["age"] <= bar_end))) {
        __accu0__.append(event2);
      }
    }
    return __accu0__;
  })();
  if (__t__(__t__(start == end) && !__t__(len(inside)))) {
    return null;
  }
  var phrase = _phrase_shape(track["curve"], start, end, inside);
  var turn = phrase["turn"];
  var expression = __t__(turn !== null) ? turn.py_get("expression") : null;
  if (__t__(__t__(!__t__(expression)) || expression == "flow")) {
    var midpoint = (start + end) / 2;
    var nearest_distance = float("inf");
    var expression = "flow";
    for (var event of inside) {
      var mark = event.py_get("expression");
      var distance = abs(event["age"] - midpoint);
      if (__t__(__t__(mark) && __t__(mark != "flow") && distance < nearest_distance)) {
        var nearest_distance = distance;
        var expression = mark;
      }
    }
  }
  return dict({ "track": track, "start": start, "end": end, "phrase": phrase, "expression": expression });
};
var _choose_response = function(track, target, chord, lead_pitch) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "track":
            var track = __allkwargs0__[__attrib0__];
            break;
          case "target":
            var target = __allkwargs0__[__attrib0__];
            break;
          case "chord":
            var chord = __allkwargs0__[__attrib0__];
            break;
          case "lead_pitch":
            var lead_pitch = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var scale = __t__(track == "personal") ? PERSONAL_SCALE : HISTORY_SCALE;
  var chord_tones = (function() {
    var __accu0__ = [];
    for (var pitch2 of scale) {
      if (__t__(_chord_contains(chord, pitch2))) {
        __accu0__.append(pitch2);
      }
    }
    return __accu0__;
  })();
  if (__t__(lead_pitch !== null)) {
    var spaced = (function() {
      var __accu0__ = [];
      for (var pitch2 of chord_tones) {
        if (__t__(!__in__(__mod__(abs(pitch2 - lead_pitch), 12), [0, 1, 2, 10, 11]))) {
          __accu0__.append(pitch2);
        }
      }
      return __accu0__;
    })();
    if (__t__(len(spaced))) {
      var chord_tones = spaced;
    }
  }
  var best = chord_tones[0];
  for (var pitch of chord_tones) {
    if (__t__(abs(pitch - target) < abs(best - target))) {
      var best = pitch;
    }
  }
  return best;
};
var _compose_bar = function(active, lead, score, chord, start_age, time, beat, closing) {
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "active":
            var active = __allkwargs0__[__attrib0__];
            break;
          case "lead":
            var lead = __allkwargs0__[__attrib0__];
            break;
          case "score":
            var score = __allkwargs0__[__attrib0__];
            break;
          case "chord":
            var chord = __allkwargs0__[__attrib0__];
            break;
          case "start_age":
            var start_age = __allkwargs0__[__attrib0__];
            break;
          case "time":
            var time = __allkwargs0__[__attrib0__];
            break;
          case "beat":
            var beat = __allkwargs0__[__attrib0__];
            break;
          case "closing":
            var closing = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  var lead_notes = [];
  var parts = [lead];
  for (var part of active) {
    if (__t__(part !== lead)) {
      parts.append(part);
    }
  }
  var seconds_per_year = score["seconds_per_year"];
  for (var part of parts) {
    var track = part["track"];
    var expression = part["expression"];
    var phrase = part["phrase"];
    var leads = part === lead;
    var pitches = _choose_phrase(track["name"], phrase["shape"], phrase["height"], chord, track["previous"]);
    var rhythm = __t__(leads) ? _phrase_rhythm(expression, closing) : _response_rhythm(expression);
    var start = max(time, (part["start"] - start_age) * seconds_per_year);
    var stop = min(time + 4 * beat, (part["end"] - start_age) * seconds_per_year);
    var pace = min(1, max(0.3, (stop - start) / (4 * beat)));
    for (var [offset, index, duration] of rhythm) {
      var note_time = start + offset * beat * pace;
      var note_age = max(part["start"], min(part["end"], score["age_at"](note_time)));
      var length = duration * pace;
      var note_end = note_time + length * beat;
      if (__t__(leads)) {
        var pitch = pitches[index];
        var velocity = __t__(__t__(expression == "accent") && index == 0) ? 0.76 : 0.55;
        lead_notes.append(dict({ "time": note_time, "pitch": pitch, "end": note_end }));
      } else {
        var lead_pitch = null;
        for (var note of lead_notes) {
          if (__t__(__t__(note["time"] < note_end) && note["end"] > note_time)) {
            var lead_pitch = note["pitch"];
            break;
          }
        }
        var pitch = _choose_response(track["name"], pitches[index], chord, lead_pitch);
        var velocity = 0.32;
      }
      score["add"](track["name"], note_time, pitch, length, velocity, "melody", note_age);
      track["previous"] = pitch;
    }
  }
};
var compose_score = function(history, profile, mode, include_future, tempo, focus, imagined) {
  if (typeof tempo == "undefined" || tempo != null && tempo.hasOwnProperty("__kwargtrans__")) {
    ;
    var tempo = 72;
  }
  ;
  if (typeof focus == "undefined" || focus != null && focus.hasOwnProperty("__kwargtrans__")) {
    ;
    var focus = "youth";
  }
  ;
  if (typeof imagined == "undefined" || imagined != null && imagined.hasOwnProperty("__kwargtrans__")) {
    ;
    var imagined = null;
  }
  ;
  if (arguments.length) {
    var __ilastarg0__ = arguments.length - 1;
    if (arguments[__ilastarg0__] && arguments[__ilastarg0__].hasOwnProperty("__kwargtrans__")) {
      var __allkwargs0__ = arguments[__ilastarg0__--];
      for (var __attrib0__ in __allkwargs0__) {
        switch (__attrib0__) {
          case "history":
            var history = __allkwargs0__[__attrib0__];
            break;
          case "profile":
            var profile = __allkwargs0__[__attrib0__];
            break;
          case "mode":
            var mode = __allkwargs0__[__attrib0__];
            break;
          case "include_future":
            var include_future = __allkwargs0__[__attrib0__];
            break;
          case "tempo":
            var tempo = __allkwargs0__[__attrib0__];
            break;
          case "focus":
            var focus = __allkwargs0__[__attrib0__];
            break;
          case "imagined":
            var imagined = __allkwargs0__[__attrib0__];
            break;
        }
      }
    }
  } else {
  }
  if (__t__(imagined === null)) {
    var imagined = [];
  }
  var extends_personal = __t__(mode != "history") && len(imagined) > 0;
  var personal_events = profile["events"];
  var history_events = _history_anchors(history);
  var timeline = profile;
  if (__t__(extends_personal)) {
    var timeline = dict({ "events": personal_events, "currentAge": imagined[len(imagined) - 1]["age"] });
  }
  var window2 = playback_range(history, timeline, mode, include_future, focus);
  var beat = _beat_length(tempo);
  var tracks = [];
  if (__t__(__t__(mode != "history") && len(personal_events))) {
    var has_gap = __t__(extends_personal) && __t__(profile["currentAge"] < imagined[0]["age"]) && imagined[0].py_get("boundary");
    var events = personal_events;
    if (__t__(__t__(extends_personal) && !__t__(has_gap))) {
      var events = (function() {
        var __accu0__ = [];
        for (var group of [personal_events, imagined]) {
          for (var event of group) {
            __accu0__.append(event);
          }
        }
        return __accu0__;
      })();
    }
    tracks.append(dict({ "name": "personal", "events": events }));
    if (__t__(has_gap)) {
      tracks.append(dict({ "name": "personal", "events": imagined }));
    }
  }
  if (__t__(mode != "personal")) {
    tracks.append(dict({ "name": "history", "events": history_events }));
  }
  var visible = (function() {
    var __accu0__ = [];
    for (var event of personal_events) {
      if (__t__(window2["start"] <= event["age"] && event["age"] <= window2["end"])) {
        __accu0__.append(event);
      }
    }
    return __accu0__;
  })();
  var personal_only = __t__(mode == "personal") || __t__(mode == "duet") && window2["end"] < history_events[0]["age"];
  if (__t__(__t__(!__t__(extends_personal)) && __t__(personal_only) && __t__(len(personal_events) == 1) && len(visible))) {
    return compose_passage(history, profile, "personal", visible[0], tempo);
  }
  if (__t__(__t__(mode == "personal") && len(visible))) {
    var start = max(window2["start"], personal_events[0]["age"]);
    var end = __t__(extends_personal) ? window2["end"] : min(window2["end"], personal_events[len(personal_events) - 1]["age"]);
    if (__t__(start == end)) {
      return compose_passage(history, profile, "personal", visible[0], tempo);
    }
    var window2 = dict({ "start": start, "end": end });
  }
  if (__t__(extends_personal)) {
    var bars = max(8, ceil((window2["end"] - window2["start"]) / 5));
  } else {
    var bars = __t__(__t__(personal_only) && len(visible) <= 2) ? 4 : 8;
  }
  var score = _fresh_score(window2, bars, beat);
  for (var track of tracks) {
    track["curve"] = make_curve(track["events"]);
    track["previous"] = null;
  }
  var turn_led_last_bar = false;
  for (var bar = 0; bar < bars; bar++) {
    var time = bar * 4 * beat;
    var closing = bar == bars - 1;
    var chord = __t__(closing) ? CHORDS[len(CHORDS) - 1] : CHORDS[__mod__(bar, len(CHORDS))];
    score["harmony"](time, chord, closing);
    var bar_start = score["age_at"](time);
    var bar_end = score["age_at"](time + 4 * beat);
    var active = [];
    for (var track of tracks) {
      var part = _bar_part(track, bar_start, bar_end, closing);
      if (__t__(part !== null)) {
        active.append(part);
      }
    }
    if (__t__(!__t__(len(active)))) {
      continue;
    }
    var primary = active[__mod__(Math.floor(bar / 2), len(active))];
    var compact = null;
    var turn = null;
    for (var part of active) {
      var events = part["track"]["events"];
      if (__t__(__t__(compact === null) && __t__(part["start"] == events[0]["age"]) && part["end"] == events[len(events) - 1]["age"])) {
        var compact = part;
      }
      if (__t__(__t__(turn === null) && __t__(!__t__(turn_led_last_bar)) && part["phrase"]["turn"] !== null)) {
        var turn = part;
      }
    }
    var lead = __t__(compact !== null) ? compact : __t__(turn !== null) ? turn : primary;
    var turn_led_last_bar = __t__(lead !== primary) && lead === turn;
    _compose_bar(active, lead, score, chord, window2["start"], time, beat, closing);
  }
  return score["finish"]();
};
export {
  compose_passage,
  compose_score,
  draw_future_scenario,
  imagined_events,
  make_curve,
  playback_range,
  dict as pythonDict,
  view_range
};
