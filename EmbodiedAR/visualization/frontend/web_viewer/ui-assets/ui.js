function jA(a, l) {
  for (var r = 0; r < l.length; r++) {
    const s = l[r];
    if (typeof s != "string" && !Array.isArray(s)) {
      for (const u in s)
        if (u !== "default" && !(u in a)) {
          const f = Object.getOwnPropertyDescriptor(s, u);
          f && Object.defineProperty(a, u, f.get ? f : {
            enumerable: !0,
            get: () => s[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(a, Symbol.toStringTag, { value: "Module" }));
}
function Db(a) {
  return a && a.__esModule && Object.prototype.hasOwnProperty.call(a, "default") ? a.default : a;
}
var Pd = { exports: {} }, rs = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var I0;
function zA() {
  if (I0) return rs;
  I0 = 1;
  var a = Symbol.for("react.transitional.element"), l = Symbol.for("react.fragment");
  function r(s, u, f) {
    var d = null;
    if (f !== void 0 && (d = "" + f), u.key !== void 0 && (d = "" + u.key), "key" in u) {
      f = {};
      for (var h in u)
        h !== "key" && (f[h] = u[h]);
    } else f = u;
    return u = f.ref, {
      $$typeof: a,
      type: s,
      key: d,
      ref: u !== void 0 ? u : null,
      props: f
    };
  }
  return rs.Fragment = l, rs.jsx = r, rs.jsxs = r, rs;
}
var J0;
function UA() {
  return J0 || (J0 = 1, Pd.exports = zA()), Pd.exports;
}
var S = UA(), kd = { exports: {} }, ss = {}, Gd = { exports: {} }, Xd = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var W0;
function BA() {
  return W0 || (W0 = 1, (function(a) {
    function l(B, q) {
      var G = B.length;
      B.push(q);
      e: for (; 0 < G; ) {
        var $ = G - 1 >>> 1, F = B[$];
        if (0 < u(F, q))
          B[$] = q, B[G] = F, G = $;
        else break e;
      }
    }
    function r(B) {
      return B.length === 0 ? null : B[0];
    }
    function s(B) {
      if (B.length === 0) return null;
      var q = B[0], G = B.pop();
      if (G !== q) {
        B[0] = G;
        e: for (var $ = 0, F = B.length, ne = F >>> 1; $ < ne; ) {
          var ve = 2 * ($ + 1) - 1, ye = B[ve], R = ve + 1, X = B[R];
          if (0 > u(ye, G))
            R < F && 0 > u(X, ye) ? (B[$] = X, B[R] = G, $ = R) : (B[$] = ye, B[ve] = G, $ = ve);
          else if (R < F && 0 > u(X, G))
            B[$] = X, B[R] = G, $ = R;
          else break e;
        }
      }
      return q;
    }
    function u(B, q) {
      var G = B.sortIndex - q.sortIndex;
      return G !== 0 ? G : B.id - q.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var d = Date, h = d.now();
      a.unstable_now = function() {
        return d.now() - h;
      };
    }
    var g = [], b = [], y = 1, p = null, x = 3, T = !1, w = !1, A = !1, C = !1, D = typeof setTimeout == "function" ? setTimeout : null, O = typeof clearTimeout == "function" ? clearTimeout : null, M = typeof setImmediate < "u" ? setImmediate : null;
    function j(B) {
      for (var q = r(b); q !== null; ) {
        if (q.callback === null) s(b);
        else if (q.startTime <= B)
          s(b), q.sortIndex = q.expirationTime, l(g, q);
        else break;
        q = r(b);
      }
    }
    function P(B) {
      if (A = !1, j(B), !w)
        if (r(g) !== null)
          w = !0, K || (K = !0, te());
        else {
          var q = r(b);
          q !== null && ae(P, q.startTime - B);
        }
    }
    var K = !1, z = -1, Z = 5, le = -1;
    function ee() {
      return C ? !0 : !(a.unstable_now() - le < Z);
    }
    function se() {
      if (C = !1, K) {
        var B = a.unstable_now();
        le = B;
        var q = !0;
        try {
          e: {
            w = !1, A && (A = !1, O(z), z = -1), T = !0;
            var G = x;
            try {
              t: {
                for (j(B), p = r(g); p !== null && !(p.expirationTime > B && ee()); ) {
                  var $ = p.callback;
                  if (typeof $ == "function") {
                    p.callback = null, x = p.priorityLevel;
                    var F = $(
                      p.expirationTime <= B
                    );
                    if (B = a.unstable_now(), typeof F == "function") {
                      p.callback = F, j(B), q = !0;
                      break t;
                    }
                    p === r(g) && s(g), j(B);
                  } else s(g);
                  p = r(g);
                }
                if (p !== null) q = !0;
                else {
                  var ne = r(b);
                  ne !== null && ae(
                    P,
                    ne.startTime - B
                  ), q = !1;
                }
              }
              break e;
            } finally {
              p = null, x = G, T = !1;
            }
            q = void 0;
          }
        } finally {
          q ? te() : K = !1;
        }
      }
    }
    var te;
    if (typeof M == "function")
      te = function() {
        M(se);
      };
    else if (typeof MessageChannel < "u") {
      var ue = new MessageChannel(), me = ue.port2;
      ue.port1.onmessage = se, te = function() {
        me.postMessage(null);
      };
    } else
      te = function() {
        D(se, 0);
      };
    function ae(B, q) {
      z = D(function() {
        B(a.unstable_now());
      }, q);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(B) {
      B.callback = null;
    }, a.unstable_forceFrameRate = function(B) {
      0 > B || 125 < B ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : Z = 0 < B ? Math.floor(1e3 / B) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return x;
    }, a.unstable_next = function(B) {
      switch (x) {
        case 1:
        case 2:
        case 3:
          var q = 3;
          break;
        default:
          q = x;
      }
      var G = x;
      x = q;
      try {
        return B();
      } finally {
        x = G;
      }
    }, a.unstable_requestPaint = function() {
      C = !0;
    }, a.unstable_runWithPriority = function(B, q) {
      switch (B) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          B = 3;
      }
      var G = x;
      x = B;
      try {
        return q();
      } finally {
        x = G;
      }
    }, a.unstable_scheduleCallback = function(B, q, G) {
      var $ = a.unstable_now();
      switch (typeof G == "object" && G !== null ? (G = G.delay, G = typeof G == "number" && 0 < G ? $ + G : $) : G = $, B) {
        case 1:
          var F = -1;
          break;
        case 2:
          F = 250;
          break;
        case 5:
          F = 1073741823;
          break;
        case 4:
          F = 1e4;
          break;
        default:
          F = 5e3;
      }
      return F = G + F, B = {
        id: y++,
        callback: q,
        priorityLevel: B,
        startTime: G,
        expirationTime: F,
        sortIndex: -1
      }, G > $ ? (B.sortIndex = G, l(b, B), r(g) === null && B === r(b) && (A ? (O(z), z = -1) : A = !0, ae(P, G - $))) : (B.sortIndex = F, l(g, B), w || T || (w = !0, K || (K = !0, te()))), B;
    }, a.unstable_shouldYield = ee, a.unstable_wrapCallback = function(B) {
      var q = x;
      return function() {
        var G = x;
        x = q;
        try {
          return B.apply(this, arguments);
        } finally {
          x = G;
        }
      };
    };
  })(Xd)), Xd;
}
var e1;
function LA() {
  return e1 || (e1 = 1, Gd.exports = BA()), Gd.exports;
}
var Kd = { exports: {} }, xe = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var t1;
function HA() {
  if (t1) return xe;
  t1 = 1;
  var a = Symbol.for("react.transitional.element"), l = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), s = Symbol.for("react.strict_mode"), u = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), d = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), g = Symbol.for("react.suspense"), b = Symbol.for("react.memo"), y = Symbol.for("react.lazy"), p = Symbol.for("react.activity"), x = Symbol.for("react.view_transition"), T = Symbol.iterator;
  function w(R) {
    return R === null || typeof R != "object" ? null : (R = T && R[T] || R["@@iterator"], typeof R == "function" ? R : null);
  }
  var A = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, C = Object.assign, D = {};
  function O(R, X, W) {
    this.props = R, this.context = X, this.refs = D, this.updater = W || A;
  }
  O.prototype.isReactComponent = {}, O.prototype.setState = function(R, X) {
    if (typeof R != "object" && typeof R != "function" && R != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, R, X, "setState");
  }, O.prototype.forceUpdate = function(R) {
    this.updater.enqueueForceUpdate(this, R, "forceUpdate");
  };
  function M() {
  }
  M.prototype = O.prototype;
  function j(R, X, W) {
    this.props = R, this.context = X, this.refs = D, this.updater = W || A;
  }
  var P = j.prototype = new M();
  P.constructor = j, C(P, O.prototype), P.isPureReactComponent = !0;
  var K = Array.isArray;
  function z() {
  }
  var Z = { H: null, A: null, T: null, S: null }, le = Object.prototype.hasOwnProperty;
  function ee(R, X, W) {
    var J = W.ref;
    return {
      $$typeof: a,
      type: R,
      key: X,
      ref: J !== void 0 ? J : null,
      props: W
    };
  }
  function se(R, X) {
    return ee(R.type, X, R.props);
  }
  function te(R) {
    return typeof R == "object" && R !== null && R.$$typeof === a;
  }
  function ue(R) {
    var X = { "=": "=0", ":": "=2" };
    return "$" + R.replace(/[=:]/g, function(W) {
      return X[W];
    });
  }
  var me = /\/+/g;
  function ae(R, X) {
    return typeof R == "object" && R !== null && R.key != null ? ue("" + R.key) : X.toString(36);
  }
  function B(R) {
    switch (R.status) {
      case "fulfilled":
        return R.value;
      case "rejected":
        throw R.reason;
      default:
        switch (typeof R.status == "string" ? R.then(z, z) : (R.status = "pending", R.then(
          function(X) {
            R.status === "pending" && (R.status = "fulfilled", R.value = X);
          },
          function(X) {
            R.status === "pending" && (R.status = "rejected", R.reason = X);
          }
        )), R.status) {
          case "fulfilled":
            return R.value;
          case "rejected":
            throw R.reason;
        }
    }
    throw R;
  }
  function q(R, X, W, J, de) {
    var he = typeof R;
    (he === "undefined" || he === "boolean") && (R = null);
    var be = !1;
    if (R === null) be = !0;
    else
      switch (he) {
        case "bigint":
        case "string":
        case "number":
          be = !0;
          break;
        case "object":
          switch (R.$$typeof) {
            case a:
            case l:
              be = !0;
              break;
            case y:
              return be = R._init, q(
                be(R._payload),
                X,
                W,
                J,
                de
              );
          }
      }
    if (be)
      return de = de(R), be = J === "" ? "." + ae(R, 0) : J, K(de) ? (W = "", be != null && (W = be.replace(me, "$&/") + "/"), q(de, X, W, "", function(Ge) {
        return Ge;
      })) : de != null && (te(de) && (de = se(
        de,
        W + (de.key == null || R && R.key === de.key ? "" : ("" + de.key).replace(
          me,
          "$&/"
        ) + "/") + be
      )), X.push(de)), 1;
    be = 0;
    var re = J === "" ? "." : J + ":";
    if (K(R))
      for (var pe = 0; pe < R.length; pe++)
        J = R[pe], he = re + ae(J, pe), be += q(
          J,
          X,
          W,
          he,
          de
        );
    else if (pe = w(R), typeof pe == "function")
      for (R = pe.call(R), pe = 0; !(J = R.next()).done; )
        J = J.value, he = re + ae(J, pe++), be += q(
          J,
          X,
          W,
          he,
          de
        );
    else if (he === "object") {
      if (typeof R.then == "function")
        return q(
          B(R),
          X,
          W,
          J,
          de
        );
      throw X = String(R), Error(
        "Objects are not valid as a React child (found: " + (X === "[object Object]" ? "object with keys {" + Object.keys(R).join(", ") + "}" : X) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return be;
  }
  function G(R, X, W) {
    if (R == null) return R;
    var J = [], de = 0;
    return q(R, J, "", "", function(he) {
      return X.call(W, he, de++);
    }), J;
  }
  function $(R) {
    if (R._status === -1) {
      var X = R._result, W = X();
      W.then(
        function(J) {
          (R._status === 0 || R._status === -1) && (R._status = 1, R._result = J, W.status === void 0 && (W.status = "fulfilled", W.value = J));
        },
        function(J) {
          (R._status === 0 || R._status === -1) && (R._status = 2, R._result = J, W.status === void 0 && (W.status = "rejected", W.reason = J));
        }
      ), R._status === -1 && (R._status = 0, R._result = W);
    }
    if (R._status === 1) return R._result.default;
    throw R._result;
  }
  var F = typeof reportError == "function" ? reportError : function(R) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var X = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof R == "object" && R !== null && typeof R.message == "string" ? String(R.message) : String(R),
        error: R
      });
      if (!window.dispatchEvent(X)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", R);
      return;
    }
    console.error(R);
  };
  function ne(R) {
    var X = Z.T, W = {};
    W.types = X !== null ? X.types : null, Z.T = W;
    try {
      var J = R(), de = Z.S;
      de !== null && de(W, J), typeof J == "object" && J !== null && typeof J.then == "function" && J.then(z, F);
    } catch (he) {
      F(he);
    } finally {
      X !== null && W.types !== null && (X.types = W.types), Z.T = X;
    }
  }
  function ve(R) {
    var X = Z.T;
    if (X !== null) {
      var W = X.types;
      W === null ? X.types = [R] : W.indexOf(R) === -1 && W.push(R);
    } else ne(ve.bind(null, R));
  }
  var ye = {
    map: G,
    forEach: function(R, X, W) {
      G(
        R,
        function() {
          X.apply(this, arguments);
        },
        W
      );
    },
    count: function(R) {
      var X = 0;
      return G(R, function() {
        X++;
      }), X;
    },
    toArray: function(R) {
      return G(R, function(X) {
        return X;
      }) || [];
    },
    only: function(R) {
      if (!te(R))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return R;
    }
  };
  return xe.Activity = p, xe.Children = ye, xe.Component = O, xe.Fragment = r, xe.Profiler = u, xe.PureComponent = j, xe.StrictMode = s, xe.Suspense = g, xe.ViewTransition = x, xe.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Z, xe.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(R) {
      return Z.H.useMemoCache(R);
    }
  }, xe.addTransitionType = ve, xe.cache = function(R) {
    return function() {
      return R.apply(null, arguments);
    };
  }, xe.cacheSignal = function() {
    return null;
  }, xe.cloneElement = function(R, X, W) {
    if (R == null)
      throw Error(
        "The argument must be a React element, but you passed " + R + "."
      );
    var J = C({}, R.props), de = R.key;
    if (X != null)
      for (he in X.key !== void 0 && (de = "" + X.key), X)
        !le.call(X, he) || he === "key" || he === "__self" || he === "__source" || he === "ref" && X.ref === void 0 || (J[he] = X[he]);
    var he = arguments.length - 2;
    if (he === 1) J.children = W;
    else if (1 < he) {
      for (var be = Array(he), re = 0; re < he; re++)
        be[re] = arguments[re + 2];
      J.children = be;
    }
    return ee(R.type, de, J);
  }, xe.createContext = function(R) {
    return R = {
      $$typeof: d,
      _currentValue: R,
      _currentValue2: R,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, R.Provider = R, R.Consumer = {
      $$typeof: f,
      _context: R
    }, R;
  }, xe.createElement = function(R, X, W) {
    var J, de = {}, he = null;
    if (X != null)
      for (J in X.key !== void 0 && (he = "" + X.key), X)
        le.call(X, J) && J !== "key" && J !== "__self" && J !== "__source" && (de[J] = X[J]);
    var be = arguments.length - 2;
    if (be === 1) de.children = W;
    else if (1 < be) {
      for (var re = Array(be), pe = 0; pe < be; pe++)
        re[pe] = arguments[pe + 2];
      de.children = re;
    }
    if (R && R.defaultProps)
      for (J in be = R.defaultProps, be)
        de[J] === void 0 && (de[J] = be[J]);
    return ee(R, he, de);
  }, xe.createRef = function() {
    return { current: null };
  }, xe.forwardRef = function(R) {
    return { $$typeof: h, render: R };
  }, xe.isValidElement = te, xe.lazy = function(R) {
    return {
      $$typeof: y,
      _payload: { _status: -1, _result: R },
      _init: $
    };
  }, xe.memo = function(R, X) {
    return {
      $$typeof: b,
      type: R,
      compare: X === void 0 ? null : X
    };
  }, xe.startTransition = ne, xe.unstable_useCacheRefresh = function() {
    return Z.H.useCacheRefresh();
  }, xe.use = function(R) {
    return Z.H.use(R);
  }, xe.useActionState = function(R, X, W) {
    return Z.H.useActionState(R, X, W);
  }, xe.useCallback = function(R, X) {
    return Z.H.useCallback(R, X);
  }, xe.useContext = function(R) {
    return Z.H.useContext(R);
  }, xe.useDebugValue = function() {
  }, xe.useDeferredValue = function(R, X) {
    return Z.H.useDeferredValue(R, X);
  }, xe.useEffect = function(R, X) {
    return Z.H.useEffect(R, X);
  }, xe.useEffectEvent = function(R) {
    return Z.H.useEffectEvent(R);
  }, xe.useId = function() {
    return Z.H.useId();
  }, xe.useImperativeHandle = function(R, X, W) {
    return Z.H.useImperativeHandle(R, X, W);
  }, xe.useInsertionEffect = function(R, X) {
    return Z.H.useInsertionEffect(R, X);
  }, xe.useLayoutEffect = function(R, X) {
    return Z.H.useLayoutEffect(R, X);
  }, xe.useMemo = function(R, X) {
    return Z.H.useMemo(R, X);
  }, xe.useOptimistic = function(R, X) {
    return Z.H.useOptimistic(R, X);
  }, xe.useReducer = function(R, X, W) {
    return Z.H.useReducer(R, X, W);
  }, xe.useRef = function(R) {
    return Z.H.useRef(R);
  }, xe.useState = function(R) {
    return Z.H.useState(R);
  }, xe.useSyncExternalStore = function(R, X, W) {
    return Z.H.useSyncExternalStore(
      R,
      X,
      W
    );
  }, xe.useTransition = function() {
    return Z.H.useTransition();
  }, xe.version = "19.3.1", xe;
}
var n1;
function um() {
  return n1 || (n1 = 1, Kd.exports = HA()), Kd.exports;
}
var Zd = { exports: {} }, Ct = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var a1;
function VA() {
  if (a1) return Ct;
  a1 = 1;
  var a = um();
  function l(y) {
    var p = "https://react.dev/errors/" + y;
    if (1 < arguments.length) {
      p += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var x = 2; x < arguments.length; x++)
        p += "&args[]=" + encodeURIComponent(arguments[x]);
    }
    return "Minified React error #" + y + "; visit " + p + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var s = {
    d: {
      f: r,
      r: function() {
        throw Error(l(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, u = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), d = Symbol.for("react.optimistic_key");
  function h(y, p, x) {
    var T = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: u,
      key: T == null ? null : T === d ? d : "" + T,
      children: y,
      containerInfo: p,
      implementation: x
    };
  }
  var g = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function b(y, p) {
    if (y === "font") return "";
    if (typeof p == "string")
      return p === "use-credentials" ? p : "";
  }
  return Ct.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = s, Ct.browser = function(y) {
    return { $$typeof: f, _reason: y };
  }, Ct.createPortal = function(y, p) {
    var x = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!p || p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)
      throw Error(l(299));
    return h(y, p, null, x);
  }, Ct.flushSync = function(y) {
    var p = g.T, x = s.p;
    try {
      if (g.T = null, s.p = 2, y) return y();
    } finally {
      g.T = p, s.p = x, s.d.f();
    }
  }, Ct.preconnect = function(y, p) {
    typeof y == "string" && (p ? (p = p.crossOrigin, p = typeof p == "string" ? p === "use-credentials" ? p : "" : void 0) : p = null, s.d.C(y, p));
  }, Ct.prefetchDNS = function(y) {
    typeof y == "string" && s.d.D(y);
  }, Ct.preinit = function(y, p) {
    if (typeof y == "string" && p && typeof p.as == "string") {
      var x = p.as, T = b(x, p.crossOrigin), w = typeof p.integrity == "string" ? p.integrity : void 0, A = typeof p.fetchPriority == "string" ? p.fetchPriority : void 0;
      x === "style" ? s.d.S(
        y,
        typeof p.precedence == "string" ? p.precedence : void 0,
        {
          crossOrigin: T,
          integrity: w,
          fetchPriority: A
        }
      ) : x === "script" && s.d.X(y, {
        crossOrigin: T,
        integrity: w,
        fetchPriority: A,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0
      });
    }
  }, Ct.preinitModule = function(y, p) {
    if (typeof y == "string")
      if (typeof p == "object" && p !== null) {
        if (p.as == null || p.as === "script") {
          var x = b(
            p.as,
            p.crossOrigin
          );
          s.d.M(y, {
            crossOrigin: x,
            integrity: typeof p.integrity == "string" ? p.integrity : void 0,
            nonce: typeof p.nonce == "string" ? p.nonce : void 0,
            fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
          });
        }
      } else p == null && s.d.M(y);
  }, Ct.preload = function(y, p) {
    if (typeof y == "string" && typeof p == "object" && p !== null && typeof p.as == "string") {
      var x = p.as, T = b(x, p.crossOrigin);
      s.d.L(y, x, {
        crossOrigin: T,
        integrity: typeof p.integrity == "string" ? p.integrity : void 0,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0,
        type: typeof p.type == "string" ? p.type : void 0,
        fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0,
        referrerPolicy: typeof p.referrerPolicy == "string" ? p.referrerPolicy : void 0,
        imageSrcSet: typeof p.imageSrcSet == "string" ? p.imageSrcSet : void 0,
        imageSizes: typeof p.imageSizes == "string" ? p.imageSizes : void 0,
        media: typeof p.media == "string" ? p.media : void 0
      });
    }
  }, Ct.preloadModule = function(y, p) {
    if (typeof y == "string")
      if (p) {
        var x = b(p.as, p.crossOrigin);
        s.d.m(y, {
          as: typeof p.as == "string" && p.as !== "script" ? p.as : void 0,
          crossOrigin: x,
          integrity: typeof p.integrity == "string" ? p.integrity : void 0,
          nonce: typeof p.nonce == "string" ? p.nonce : void 0,
          fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
        });
      } else s.d.m(y);
  }, Ct.requestFormReset = function(y) {
    s.d.r(y);
  }, Ct.unstable_batchedUpdates = function(y, p) {
    return y(p);
  }, Ct.useFormState = function(y, p, x) {
    return g.H.useFormState(y, p, x);
  }, Ct.useFormStatus = function() {
    return g.H.useHostTransitionStatus();
  }, Ct.version = "19.3.1", Ct;
}
var l1;
function Mb() {
  if (l1) return Zd.exports;
  l1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return a(), Zd.exports = VA(), Zd.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var i1;
function qA() {
  if (i1) return ss;
  i1 = 1;
  var a = LA(), l = um(), r = Mb();
  function s(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, n = t; n && !n.alternate; )
      t = n, (t.flags & 4098) !== 0 && (e = t.return), n = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function d(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function g(e) {
    if (f(e) !== e)
      throw Error(s(188));
  }
  function b(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(s(188));
      return t !== e ? null : e;
    }
    for (var n = e, i = t; ; ) {
      var o = n.return;
      if (o === null) break;
      var c = o.alternate;
      if (c === null) {
        if (i = o.return, i !== null) {
          n = i;
          continue;
        }
        break;
      }
      if (o.child === c.child) {
        for (c = o.child; c; ) {
          if (c === n) return g(o), e;
          if (c === i) return g(o), t;
          c = c.sibling;
        }
        throw Error(s(188));
      }
      if (n.return !== i.return) n = o, i = c;
      else {
        for (var m = !1, E = o.child; E; ) {
          if (E === n) {
            m = !0, n = o, i = c;
            break;
          }
          if (E === i) {
            m = !0, i = o, n = c;
            break;
          }
          E = E.sibling;
        }
        if (!m) {
          for (E = c.child; E; ) {
            if (E === n) {
              m = !0, n = c, i = o;
              break;
            }
            if (E === i) {
              m = !0, i = c, n = o;
              break;
            }
            E = E.sibling;
          }
          if (!m) throw Error(s(189));
        }
      }
      if (n.alternate !== i) throw Error(s(190));
    }
    if (n.tag !== 3) throw Error(s(188));
    return n.stateNode.current === n ? e : t;
  }
  function y(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = y(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function p(e, t, n, i, o, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, i, o, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(
        e.child,
        t,
        n,
        i,
        o,
        c
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function x(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function T(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function w(e) {
    var t = [null, null], n = x(e);
    return n === null || A(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function A(e, t, n, i) {
    for (; n !== null; ) {
      if (n === t) i.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (i.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && A(
        e,
        t,
        n.child,
        i
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function C(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(s(559));
    }
  }
  var D = null, O = null;
  function M(e, t, n) {
    return e === n ? !0 : e === t ? (D = e, !0) : !1;
  }
  function j(e, t, n) {
    return e === n ? (O = e, !1) : e === t ? (O !== null && (D = e), !0) : !1;
  }
  function P(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function K(e, t, n) {
    for (var i = 0, o = e; o; o = n(o)) i++;
    o = 0;
    for (var c = t; c; c = n(c)) o++;
    for (; 0 < i - o; ) e = n(e), i--;
    for (; 0 < o - i; ) t = n(t), o--;
    for (; i--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var z = Object.assign, Z = Symbol.for("react.element"), le = Symbol.for("react.transitional.element"), ee = Symbol.for("react.portal"), se = Symbol.for("react.fragment"), te = Symbol.for("react.strict_mode"), ue = Symbol.for("react.profiler"), me = Symbol.for("react.consumer"), ae = Symbol.for("react.context"), B = Symbol.for("react.forward_ref"), q = Symbol.for("react.suspense"), G = Symbol.for("react.suspense_list"), $ = Symbol.for("react.memo"), F = Symbol.for("react.lazy"), ne = Symbol.for("react.activity"), ve = Symbol.for("react.legacy_hidden"), ye = Symbol.for("react.memo_cache_sentinel"), R = Symbol.for("react.view_transition"), X = Symbol.for("react.recoverable"), W = Symbol.iterator;
  function J(e) {
    return e === null || typeof e != "object" ? null : (e = W && e[W] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var de = Symbol.for("react.client.reference");
  function he(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === de ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case se:
        return "Fragment";
      case ue:
        return "Profiler";
      case te:
        return "StrictMode";
      case q:
        return "Suspense";
      case G:
        return "SuspenseList";
      case ne:
        return "Activity";
      case R:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case ee:
          return "Portal";
        case ae:
          return e.displayName || "Context";
        case me:
          return (e._context.displayName || "Context") + ".Consumer";
        case B:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case $:
          return t = e.displayName || null, t !== null ? t : he(e.type) || "Memo";
        case F:
          t = e._payload, e = e._init;
          try {
            return he(e(t));
          } catch {
          }
      }
    return null;
  }
  var be = Array.isArray, re = l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, pe = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ge = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Pt = [], _t = -1;
  function kt(e) {
    return { current: e };
  }
  function nt(e) {
    0 > _t || (e.current = Pt[_t], Pt[_t] = null, _t--);
  }
  function De(e, t) {
    _t++, Pt[_t] = e.current, e.current = t;
  }
  var Gt = kt(null), Sa = kt(null), Rn = kt(null), cl = kt(null);
  function Nn(e, t) {
    switch (De(Rn, t), De(Sa, e), De(Gt, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? r0(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = r0(t), e = s0(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    nt(Gt), De(Gt, e);
  }
  function Jl() {
    nt(Gt), nt(Sa), nt(Rn);
  }
  function sc(e) {
    var t = e.memoizedState;
    t !== null && (Vi._currentValue = t.memoizedState, De(cl, e)), t = Gt.current;
    var n = s0(t, e.type);
    t !== n && (De(Sa, e), De(Gt, n));
  }
  function Ms(e) {
    Sa.current === e && (nt(Gt), nt(Sa)), cl.current === e && (nt(cl), Vi._currentValue = Ge);
  }
  var oc, Rp;
  function xa(e) {
    if (oc === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        oc = t && t[1] || "", Rp = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + oc + e + Rp;
  }
  var uc = !1;
  function cc(e, t) {
    if (!e || uc) return "";
    uc = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var i = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var I = function() {
                throw Error();
              };
              if (Object.defineProperty(I.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(I, []);
                } catch (ie) {
                  var U = ie;
                }
                Reflect.construct(e, [], I);
              } else {
                try {
                  I.call();
                } catch (ie) {
                  U = ie;
                }
                I = !1;
                try {
                  var Y = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), I = !0, new e();
                } finally {
                  I && (Y !== void 0 ? Object.defineProperty(e.prototype, "props", Y) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ie) {
                U = ie;
              }
              (I = e()) && typeof I.catch == "function" && I.catch(function() {
              });
            }
          } catch (ie) {
            if (ie && U && typeof ie.stack == "string")
              return [ie.stack, U.stack];
          }
          return [null, null];
        }
      };
      i.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var o = Object.getOwnPropertyDescriptor(
        i.DetermineComponentFrameRoot,
        "name"
      );
      o && o.configurable && Object.defineProperty(
        i.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = i.DetermineComponentFrameRoot(), m = c[0], E = c[1];
      if (m && E) {
        var N = m.split(`
`), H = E.split(`
`);
        for (o = i = 0; i < N.length && !N[i].includes("DetermineComponentFrameRoot"); )
          i++;
        for (; o < H.length && !H[o].includes(
          "DetermineComponentFrameRoot"
        ); )
          o++;
        if (i === N.length || o === H.length)
          for (i = N.length - 1, o = H.length - 1; 1 <= i && 0 <= o && N[i] !== H[o]; )
            o--;
        for (; 1 <= i && 0 <= o; i--, o--)
          if (N[i] !== H[o]) {
            if (i !== 1 || o !== 1)
              do
                if (i--, o--, 0 > o || N[i] !== H[o]) {
                  var k = `
` + N[i].replace(" at new ", " at ");
                  return e.displayName && k.includes("<anonymous>") && (k = k.replace("<anonymous>", e.displayName)), k;
                }
              while (1 <= i && 0 <= o);
            break;
          }
      }
    } finally {
      uc = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? xa(n) : "";
  }
  function L2(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return xa(e.type);
      case 16:
        return xa("Lazy");
      case 13:
        return e.child !== t && t !== null ? xa("Suspense Fallback") : xa("Suspense");
      case 19:
        return xa("SuspenseList");
      case 0:
      case 15:
        return cc(e.type, !1);
      case 11:
        return cc(e.type.render, !1);
      case 1:
        return cc(e.type, !0);
      case 31:
        return xa("Activity");
      case 30:
        return xa("ViewTransition");
      default:
        return "";
    }
  }
  function Np(e) {
    try {
      var t = "", n = null;
      do
        t += L2(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (i) {
      return `
Error generating stack: ` + i.message + `
` + i.stack;
    }
  }
  var fc = Object.prototype.hasOwnProperty, dc = a.unstable_scheduleCallback, hc = a.unstable_cancelCallback, H2 = a.unstable_shouldYield, V2 = a.unstable_requestPaint, Xt = a.unstable_now, q2 = a.unstable_getCurrentPriorityLevel, Op = a.unstable_ImmediatePriority, Dp = a.unstable_UserBlockingPriority, _s = a.unstable_NormalPriority, Y2 = a.unstable_LowPriority, Mp = a.unstable_IdlePriority, P2 = a.log, k2 = a.unstable_setDisableYieldValue, hr = null, Kt = null;
  function Ea(e) {
    if (typeof P2 == "function" && k2(e), Kt && typeof Kt.setStrictMode == "function")
      try {
        Kt.setStrictMode(hr, e);
      } catch {
      }
  }
  var Zt = Math.clz32 ? Math.clz32 : K2, G2 = Math.log, X2 = Math.LN2;
  function K2(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (G2(e) / X2 | 0) | 0;
  }
  var js = 256, zs = 262144, Us = 4194304;
  function fl(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function Bs(e, t, n) {
    var i = e.pendingLanes;
    if (i === 0) return 0;
    var o = 0, c = e.suspendedLanes, m = e.pingedLanes;
    e = e.warmLanes;
    var E = i & 134217727;
    return E !== 0 ? (i = E & ~c, i !== 0 ? o = fl(i) : (m &= E, m !== 0 ? o = fl(m) : n || (n = E & ~e, n !== 0 && (o = fl(n))))) : (E = i & ~c, E !== 0 ? o = fl(E) : m !== 0 ? o = fl(m) : n || (n = i & ~e, n !== 0 && (o = fl(n)))), o === 0 ? 0 : t !== 0 && t !== o && (t & c) === 0 && (c = o & -o, n = t & -t, c >= n || c === 32 && (n & 4194048) !== 0) ? t : o;
  }
  function mr(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function _p(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var i = 31 - Zt(n), o = 1 << i;
        t |= e[i], n &= ~o;
      }
    return t;
  }
  function Z2(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function jp() {
    var e = Us;
    return Us <<= 1, (Us & 62914560) === 0 && (Us = 4194304), e;
  }
  function mc(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function pr(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function $2(e, t, n, i, o, c) {
    var m = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var E = e.entanglements, N = e.expirationTimes, H = e.hiddenUpdates;
    for (n = m & ~n; 0 < n; ) {
      var k = 31 - Zt(n), I = 1 << k;
      E[k] = 0, N[k] = -1;
      var U = H[k];
      if (U !== null)
        for (H[k] = null, k = 0; k < U.length; k++) {
          var Y = U[k];
          Y !== null && (Y.lane &= -536870913);
        }
      n &= ~I;
    }
    i !== 0 && zp(e, i, 0), c !== 0 && o === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(m & ~t));
  }
  function zp(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var i = 31 - Zt(t);
    e.entangledLanes |= t, e.entanglements[i] = e.entanglements[i] | 1073741824 | n & 261930;
  }
  function Up(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var i = 31 - Zt(n), o = 1 << i;
      o & t | e[i] & t && (e[i] |= t), n &= ~o;
    }
  }
  function Bp(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : pc(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function pc(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function gc(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Lp() {
    var e = pe.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : G0(e.type));
  }
  function Hp(e, t) {
    var n = pe.p;
    try {
      return pe.p = e, t();
    } finally {
      pe.p = n;
    }
  }
  var Kn = Math.random().toString(36).slice(2), yt = "__reactFiber$" + Kn, jt = "__reactProps$" + Kn, Wl = "__reactContainer$" + Kn, Vp = "__reactEvents$" + Kn, F2 = "__reactListeners$" + Kn, Q2 = "__reactHandles$" + Kn, qp = "__reactResources$" + Kn, gr = "__reactMarker$" + Kn, Ls = "__reactLoad$" + Kn;
  function Hs(e) {
    delete e[yt], delete e[jt], delete e[F2], delete e[Q2];
  }
  function dl(e) {
    var t;
    if (t = e[yt]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[Wl] || n[yt]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = C0(e); e !== null; ) {
            if (n = e[yt]) return n;
            e = C0(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function ei(e) {
    if (e = e[yt] || e[Wl]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function vr(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(s(33));
  }
  function ti(e) {
    var t = e[qp];
    return t || (t = e[qp] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function ht(e) {
    e[gr] = !0;
  }
  function Yp(e) {
    e[Ls] = void 0;
  }
  var Pp = /* @__PURE__ */ new Set(), kp = {};
  function hl(e, t) {
    ni(e, t), ni(e + "Capture", t);
  }
  function ni(e, t) {
    for (kp[e] = t, e = 0; e < t.length; e++)
      Pp.add(t[e]);
  }
  var I2 = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Gp = {}, Xp = {};
  function J2(e) {
    return fc.call(Xp, e) ? !0 : fc.call(Gp, e) ? !1 : I2.test(e) ? Xp[e] = !0 : (Gp[e] = !0, !1);
  }
  var ze = !1;
  function Kp() {
    var e = ze;
    return ze = !1, e;
  }
  function Vs(e, t, n) {
    if (J2(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var i = t.toLowerCase().slice(0, 5);
            if (i !== "data-" && i !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, n);
      }
  }
  function qs(e, t, n) {
    if (n === null) e.removeAttribute(t);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, n);
    }
  }
  function Zn(e, t, n, i) {
    if (i === null) e.removeAttribute(n);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, i);
    }
  }
  function $t(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Zp(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function W2(e, t, n) {
    var i = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof i < "u" && typeof i.get == "function" && typeof i.set == "function") {
      var o = i.get, c = i.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(m) {
          n = "" + m, c.call(this, m);
        }
      }), Object.defineProperty(e, t, {
        enumerable: i.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(m) {
          n = "" + m;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function vc(e) {
    if (!e._valueTracker) {
      var t = Zp(e) ? "checked" : "value";
      e._valueTracker = W2(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function $p(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), i = "";
    return e && (i = Zp(e) ? e.checked ? "true" : "false" : e.value), e = i, e !== n ? (t.setValue(e), !0) : !1;
  }
  var eT = /[\n"\\]/g;
  function rn(e) {
    return e.replace(
      eT,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function yc(e, t, n, i, o, c, m, E) {
    e.name = "", m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" ? e.type = m : e.removeAttribute("type"), t != null ? m === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + $t(t)) : e.value !== "" + $t(t) && (e.value = "" + $t(t)) : m !== "submit" && m !== "reset" || e.removeAttribute("value"), t != null ? m === "number" && e.value == t ? bc(e, $t(e.value)) : bc(e, $t(t)) : n != null ? bc(e, $t(n)) : i != null && e.removeAttribute("value"), o == null && c != null && (e.defaultChecked = !!c), o != null && (e.checked = o && typeof o != "function" && typeof o != "symbol"), E != null && typeof E != "function" && typeof E != "symbol" && typeof E != "boolean" ? e.name = "" + $t(E) : e.removeAttribute("name");
  }
  function Fp(e, t, n, i, o, c, m, E) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || n != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        vc(e);
        return;
      }
      n = n != null ? "" + $t(n) : "", t = t != null ? "" + $t(t) : n, E || t === e.value || (e.value = t), e.defaultValue = t;
    }
    i = i ?? o, i = typeof i != "function" && typeof i != "symbol" && !!i, e.checked = E ? e.checked : !!i, e.defaultChecked = !!i, m != null && typeof m != "function" && typeof m != "symbol" && typeof m != "boolean" && (e.name = m), vc(e);
  }
  function bc(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function ai(e, t, n, i) {
    if (e = e.options, t) {
      t = {};
      for (var o = 0; o < n.length; o++)
        t["$" + n[o]] = !0;
      for (n = 0; n < e.length; n++)
        o = t.hasOwnProperty("$" + e[n].value), e[n].selected !== o && (e[n].selected = o), o && i && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + $t(n), t = null, o = 0; o < e.length; o++) {
        if (e[o].value === n) {
          e[o].selected = !0, i && (e[o].defaultSelected = !0);
          return;
        }
        t !== null || e[o].disabled || (t = e[o]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Qp(e, t, n) {
    if (t != null && (t = "" + $t(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + $t(n) : "";
  }
  function Ip(e, t, n, i) {
    if (t == null) {
      if (i != null) {
        if (n != null) throw Error(s(92));
        if (be(i)) {
          if (1 < i.length) throw Error(s(93));
          i = i[0];
        }
        n = i;
      }
      n == null && (n = ""), t = n;
    }
    n = $t(t), e.defaultValue = n, i = e.textContent, i === n && i !== "" && i !== null && (e.value = i), vc(e);
  }
  function li(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var tT = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Jp(e, t, n) {
    var i = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? i ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : i ? e.setProperty(t, n) : typeof n != "number" || n === 0 || tT.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function Wp(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(s(62));
    if (e = e.style, n != null) {
      for (var i in n)
        !n.hasOwnProperty(i) || t != null && t.hasOwnProperty(i) || (i.indexOf("--") === 0 ? e.setProperty(i, "") : i === "float" ? e.cssFloat = "" : e[i] = "", ze = !0);
      for (var o in t)
        i = t[o], t.hasOwnProperty(o) && n[o] !== i && (Jp(e, o, i), ze = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && Jp(e, c, t[c]);
  }
  function Sc(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var nT = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), aT = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Ys(e) {
    return aT.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function On() {
  }
  var xc = null;
  function Ec(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var ii = null, ri = null;
  function eg(e) {
    var t = ei(e);
    if (t && (e = t.stateNode)) {
      var n = e[jt] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (yc(
            e,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), t = n.name, n.type === "radio" && t != null) {
            for (n = e; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + rn(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var i = n[t];
              if (i !== e && i.form === e.form) {
                var o = i[jt] || null;
                if (!o) throw Error(s(90));
                yc(
                  i,
                  o.value,
                  o.defaultValue,
                  o.defaultValue,
                  o.checked,
                  o.defaultChecked,
                  o.type,
                  o.name
                );
              }
            }
            for (t = 0; t < n.length; t++)
              i = n[t], i.form === e.form && $p(i);
          }
          break e;
        case "textarea":
          Qp(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && ai(e, !!n.multiple, t, !1);
      }
    }
  }
  var Tc = !1;
  function tg(e, t, n) {
    if (Tc) return e(t, n);
    Tc = !0;
    try {
      var i = e(t);
      return i;
    } finally {
      if (Tc = !1, (ii !== null || ri !== null) && (Po(), ii && (t = ii, e = ri, ri = ii = null, eg(t), e)))
        for (t = 0; t < e.length; t++) eg(e[t]);
    }
  }
  function yr(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var i = n[jt] || null;
    if (i === null) return null;
    n = i[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (i = !i.disabled) || (e = e.type, i = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !i;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        s(231, t, typeof n)
      );
    return n;
  }
  var $n = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Cc = !1;
  if ($n)
    try {
      var br = {};
      Object.defineProperty(br, "passive", {
        get: function() {
          Cc = !0;
        }
      }), window.addEventListener("test", br, br), window.removeEventListener("test", br, br);
    } catch {
      Cc = !1;
    }
  var Ta = null, Ac = null, Ps = null;
  function ng() {
    if (Ps) return Ps;
    var e, t = Ac, n = t.length, i, o = "value" in Ta ? Ta.value : Ta.textContent, c = o.length;
    for (e = 0; e < n && t[e] === o[e]; e++) ;
    var m = n - e;
    for (i = 1; i <= m && t[n - i] === o[c - i]; i++) ;
    return Ps = o.slice(e, 1 < i ? 1 - i : void 0);
  }
  function ks(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Gs() {
    return !0;
  }
  function ag() {
    return !1;
  }
  function Rt(e) {
    function t(n, i, o, c, m) {
      this._reactName = n, this._targetInst = o, this.type = i, this.nativeEvent = c, this.target = m, this.currentTarget = null;
      for (var E in e)
        e.hasOwnProperty(E) && (n = e[E], this[E] = n ? n(c) : c[E]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Gs : ag, this.isPropagationStopped = ag, this;
    }
    return z(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Gs);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Gs);
      },
      persist: function() {
      },
      isPersistent: Gs
    }), t;
  }
  var Ca = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Xs = Rt(Ca), Sr = z({}, Ca, { view: 0, detail: 0 }), lT = Rt(Sr), wc, Rc, xr, Ks = z({}, Sr, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: Oc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== xr && (xr && e.type === "mousemove" ? (wc = e.screenX - xr.screenX, Rc = e.screenY - xr.screenY) : Rc = wc = 0, xr = e), wc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : Rc;
    }
  }), lg = Rt(Ks), iT = z({}, Ks, { dataTransfer: 0 }), rT = Rt(iT), sT = z({}, Sr, { relatedTarget: 0 }), Nc = Rt(sT), oT = z({}, Ca, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), uT = Rt(oT), cT = z({}, Ca, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), fT = Rt(cT), dT = z({}, Ca, { data: 0 }), ig = Rt(dT), hT = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, mT = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, pT = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function gT(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = pT[e]) ? !!t[e] : !1;
  }
  function Oc() {
    return gT;
  }
  var vT = z({}, Sr, {
    key: function(e) {
      if (e.key) {
        var t = hT[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = ks(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? mT[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Oc,
    charCode: function(e) {
      return e.type === "keypress" ? ks(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? ks(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), yT = Rt(vT), bT = z({}, Ks, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), rg = Rt(bT), ST = z({}, Ca, { submitter: 0 }), xT = Rt(ST), ET = z({}, Sr, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Oc
  }), TT = Rt(ET), CT = z({}, Ca, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), AT = Rt(CT), wT = z({}, Ks, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), RT = Rt(wT), NT = z({}, Ca, {
    newState: 0,
    oldState: 0,
    source: 0
  }), OT = Rt(NT), DT = [9, 13, 27, 32], Dc = $n && "CompositionEvent" in window, Er = null;
  $n && "documentMode" in document && (Er = document.documentMode);
  var MT = $n && "TextEvent" in window && !Er, sg = $n && (!Dc || Er && 8 < Er && 11 >= Er), og = " ", ug = !1;
  function cg(e, t) {
    switch (e) {
      case "keyup":
        return DT.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function fg(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var si = !1;
  function _T(e, t) {
    switch (e) {
      case "compositionend":
        return fg(t);
      case "keypress":
        return t.which !== 32 ? null : (ug = !0, og);
      case "textInput":
        return e = t.data, e === og && ug ? null : e;
      default:
        return null;
    }
  }
  function jT(e, t) {
    if (si)
      return e === "compositionend" || !Dc && cg(e, t) ? (e = ng(), Ps = Ac = Ta = null, si = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return sg && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var zT = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function dg(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!zT[e.type] : t === "textarea";
  }
  function hg(e, t, n, i) {
    ii ? ri ? ri.push(i) : ri = [i] : ii = i, t = $o(t, "onChange"), 0 < t.length && (n = new Xs(
      "onChange",
      "change",
      null,
      n,
      i
    ), e.push({ event: n, listeners: t }));
  }
  var Tr = null, Cr = null;
  function UT(e) {
    e0(e, 0);
  }
  function Zs(e) {
    var t = vr(e);
    if ($p(t)) return e;
  }
  function mg(e, t) {
    if (e === "change") return t;
  }
  var pg = !1;
  if ($n) {
    var Mc;
    if ($n) {
      var _c = "oninput" in document;
      if (!_c) {
        var gg = document.createElement("div");
        gg.setAttribute("oninput", "return;"), _c = typeof gg.oninput == "function";
      }
      Mc = _c;
    } else Mc = !1;
    pg = Mc && (!document.documentMode || 9 < document.documentMode);
  }
  function vg() {
    Tr && (Tr.detachEvent("onpropertychange", yg), Cr = Tr = null);
  }
  function yg(e) {
    if (e.propertyName === "value" && Zs(Cr)) {
      var t = [];
      hg(
        t,
        Cr,
        e,
        Ec(e)
      ), tg(UT, t);
    }
  }
  function BT(e, t, n) {
    e === "focusin" ? (vg(), Tr = t, Cr = n, Tr.attachEvent("onpropertychange", yg)) : e === "focusout" && vg();
  }
  function LT(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return Zs(Cr);
  }
  function HT(e, t) {
    if (e === "click") return Zs(t);
  }
  function VT(e, t) {
    if (e === "input" || e === "change")
      return Zs(t);
  }
  function qT(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var Ft = typeof Object.is == "function" ? Object.is : qT;
  function Ar(e, t) {
    if (Ft(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), i = Object.keys(t);
    if (n.length !== i.length) return !1;
    for (i = 0; i < n.length; i++) {
      var o = n[i];
      if (!fc.call(t, o) || !Ft(e[o], t[o]))
        return !1;
    }
    return !0;
  }
  function jc(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function bg(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Sg(e, t) {
    var n = bg(e);
    e = 0;
    for (var i; n; ) {
      if (n.nodeType === 3) {
        if (i = e + n.textContent.length, e <= t && i >= t)
          return { node: n, offset: t - e };
        e = i;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = bg(n);
    }
  }
  function xg(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? xg(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Eg(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = jc(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = jc(e.document);
    }
    return t;
  }
  function zc(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var YT = $n && "documentMode" in document && 11 >= document.documentMode, oi = null, Uc = null, wr = null, Bc = !1;
  function Tg(e, t, n) {
    var i = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    Bc || oi == null || oi !== jc(i) || (i = oi, "selectionStart" in i && zc(i) ? i = { start: i.selectionStart, end: i.selectionEnd } : (i = (i.ownerDocument && i.ownerDocument.defaultView || window).getSelection(), i = {
      anchorNode: i.anchorNode,
      anchorOffset: i.anchorOffset,
      focusNode: i.focusNode,
      focusOffset: i.focusOffset
    }), wr && Ar(wr, i) || (wr = i, i = $o(Uc, "onSelect"), 0 < i.length && (t = new Xs(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: i }), t.target = oi)));
  }
  function ml(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var ui = {
    animationend: ml("Animation", "AnimationEnd"),
    animationiteration: ml("Animation", "AnimationIteration"),
    animationstart: ml("Animation", "AnimationStart"),
    transitionrun: ml("Transition", "TransitionRun"),
    transitionstart: ml("Transition", "TransitionStart"),
    transitioncancel: ml("Transition", "TransitionCancel"),
    transitionend: ml("Transition", "TransitionEnd")
  }, Lc = {}, Cg = {};
  $n && (Cg = document.createElement("div").style, "AnimationEvent" in window || (delete ui.animationend.animation, delete ui.animationiteration.animation, delete ui.animationstart.animation), "TransitionEvent" in window || delete ui.transitionend.transition);
  function pl(e) {
    if (Lc[e]) return Lc[e];
    if (!ui[e]) return e;
    var t = ui[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Cg)
        return Lc[e] = t[n];
    return e;
  }
  var Ag = pl("animationend"), wg = pl("animationiteration"), Rg = pl("animationstart"), PT = pl("transitionrun"), kT = pl("transitionstart"), GT = pl("transitioncancel"), Ng = pl("transitionend"), Og = /* @__PURE__ */ new Map(), Hc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Hc.push("scrollEnd");
  function bn(e, t) {
    Og.set(e, t), hl(t, [e]);
  }
  var XT = 0;
  function Fn(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = Tn.identifierPrefix;
    var n = XT++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function Dg(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = Oi;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var o = e[n[i]];
        if (o != null) {
          if (o === "none") return "none";
          t = t == null ? o : t + (" " + o);
        }
      }
    return t ?? e.default;
  }
  function Qn(e, t) {
    return e = Dg(e), t = Dg(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var $s = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, sn = [], ci = 0, Vc = 0;
  function Fs() {
    for (var e = ci, t = Vc = ci = 0; t < e; ) {
      var n = sn[t];
      sn[t++] = null;
      var i = sn[t];
      sn[t++] = null;
      var o = sn[t];
      sn[t++] = null;
      var c = sn[t];
      if (sn[t++] = null, i !== null && o !== null) {
        var m = i.pending;
        m === null ? o.next = o : (o.next = m.next, m.next = o), i.pending = o;
      }
      c !== 0 && Mg(n, o, c);
    }
  }
  function Qs(e, t, n, i) {
    sn[ci++] = e, sn[ci++] = t, sn[ci++] = n, sn[ci++] = i, Vc |= i, e.lanes |= i, e = e.alternate, e !== null && (e.lanes |= i);
  }
  function qc(e, t, n, i) {
    return Qs(e, t, n, i), Is(e);
  }
  function gl(e, t) {
    return Qs(e, null, null, t), Is(e);
  }
  function Mg(e, t, n) {
    e.lanes |= n;
    var i = e.alternate;
    i !== null && (i.lanes |= n);
    for (var o = !1, c = e.return; c !== null; )
      c.childLanes |= n, i = c.alternate, i !== null && (i.childLanes |= n), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (o = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, o && t !== null && (o = 31 - Zt(n), e = c.hiddenUpdates, i = e[o], i === null ? e[o] = [t] : i.push(t), t.lane = n | 536870912), c) : null;
  }
  function Is(e) {
    if (50 < $r)
      throw $r = 0, Yo = null, Error(s(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var fi = {};
  function KT(e, t, n, i) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = i, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function zt(e, t, n, i) {
    return new KT(e, t, n, i);
  }
  function Yc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function In(e, t) {
    var n = e.alternate;
    return n === null ? (n = zt(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function _g(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Js(e, t, n, i, o, c) {
    var m = 0;
    if (i = e, typeof i == "function") Yc(i) && (m = 1);
    else if (typeof i == "string")
      m = SA(
        e,
        n,
        Gt.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (i) {
        case ne:
          return e = zt(31, n, t, o), e.elementType = ne, e.lanes = c, e;
        case se:
          return vl(n.children, o, c, t);
        case te:
          m = 8, o |= 24;
          break;
        case ue:
          return e = zt(12, n, t, o | 2), e.elementType = ue, e.lanes = c, e;
        case q:
          return e = zt(13, n, t, o), e.elementType = q, e.lanes = c, e;
        case G:
          return e = zt(19, n, t, o), e.elementType = G, e.lanes = c, e;
        case ve:
        case R:
          return e = o | 32, e = zt(30, n, t, e), e.elementType = R, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof i == "object" && i !== null)
            switch (i.$$typeof) {
              case ae:
                m = 10;
                break e;
              case me:
                m = 9;
                break e;
              case B:
                m = 11;
                break e;
              case $:
                m = 14;
                break e;
              case F:
                m = 16, i = null;
                break e;
            }
          m = 29, n = Error(
            s(130, e === null ? "null" : typeof e, "")
          ), i = null;
      }
    return t = zt(m, n, t, o), t.elementType = e, t.type = i, t.lanes = c, t;
  }
  function vl(e, t, n, i) {
    return e = zt(7, e, i, t), e.lanes = n, e;
  }
  function Pc(e, t, n) {
    return e = zt(6, e, null, t), e.lanes = n, e;
  }
  function jg(e) {
    var t = zt(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function kc(e, t, n) {
    return t = zt(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = n, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var zg = /* @__PURE__ */ new WeakMap();
  function on(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = zg.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: Np(t)
      }, zg.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Np(t)
    };
  }
  var di = [], hi = 0, Ws = null, Rr = 0, un = [], cn = 0, Aa = null, Dn = 1, Mn = "";
  function Jn(e, t) {
    di[hi++] = Rr, di[hi++] = Ws, Ws = e, Rr = t;
  }
  function Ug(e, t, n) {
    un[cn++] = Dn, un[cn++] = Mn, un[cn++] = Aa, Aa = e;
    var i = Dn;
    e = Mn;
    var o = 32 - Zt(i) - 1;
    i &= ~(1 << o), n += 1;
    var c = 32 - Zt(t) + o;
    if (30 < c) {
      var m = o - o % 5;
      c = (i & (1 << m) - 1).toString(32), i >>= m, o -= m, Dn = 1 << 32 - Zt(t) + o | n << o | i, Mn = c + e;
    } else
      Dn = 1 << c | n << o | i, Mn = e;
  }
  function eo(e) {
    e.return !== null && (Jn(e, 1), Ug(e, 1, 0));
  }
  function Gc(e) {
    for (; e === Ws; )
      Ws = di[--hi], di[hi] = null, Rr = di[--hi], di[hi] = null;
    for (; e === Aa; )
      Aa = un[--cn], un[cn] = null, Mn = un[--cn], un[cn] = null, Dn = un[--cn], un[cn] = null;
  }
  function Bg(e, t) {
    un[cn++] = Dn, un[cn++] = Mn, un[cn++] = Aa, Dn = t.id, Mn = t.overflow, Aa = e;
  }
  var mt = null, Ze = null, Ae = !1, wa = null, fn = !1, Xc = Error(s(519));
  function Ra(e) {
    var t = Error(
      s(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Nr(on(t, e)), Xc;
  }
  function Lg(e) {
    var t = e.stateNode, n = e.type, i = e.memoizedProps;
    switch (t[yt] = e, t[jt] = i, n) {
      case "dialog":
        Re("cancel", t), Re("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Re("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < Qr.length; n++)
          Re(Qr[n], t);
        break;
      case "source":
        Re("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Re("error", t), Re("load", t);
        break;
      case "details":
        Re("toggle", t);
        break;
      case "input":
        Re("invalid", t), Fp(
          t,
          i.value,
          i.defaultValue,
          i.checked,
          i.defaultChecked,
          i.type,
          i.name,
          !0
        );
        break;
      case "select":
        Re("invalid", t);
        break;
      case "textarea":
        Re("invalid", t), Ip(t, i.value, i.defaultValue, i.children);
    }
    n = i.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || i.suppressHydrationWarning === !0 || l0(t.textContent, n) ? (i.popover != null && (Re("beforetoggle", t), Re("toggle", t)), i.onScroll != null && Re("scroll", t), i.onScrollEnd != null && Re("scrollend", t), i.onClick != null && (t.onclick = On), t = !0) : t = !1, t || Ra(e, !0);
  }
  function to(e) {
    for (mt = e.return; mt; )
      switch (mt.tag) {
        case 5:
        case 31:
        case 13:
          fn = !1;
          return;
        case 27:
        case 3:
          fn = !0;
          return;
        default:
          mt = mt.return;
      }
  }
  function mi(e) {
    if (e !== mt) return !1;
    if (!Ae) return to(e), Ae = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || Ed(e.type, e.memoizedProps)), n = !n), n && Ze && Ra(e), to(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      Ze = T0(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      Ze = T0(e);
    } else
      t === 27 ? (t = Ze, ka(e.type) ? (e = Md, Md = null, Ze = e) : Ze = t) : Ze = mt ? hn(e.stateNode.nextSibling) : null;
    return !0;
  }
  function yl() {
    Ze = mt = null, Ae = !1;
  }
  function Kc() {
    var e = wa;
    return e !== null && (Lt === null ? Lt = e : Lt.push.apply(
      Lt,
      e
    ), wa = null), e;
  }
  function Nr(e) {
    wa === null ? wa = [e] : wa.push(e);
  }
  var Zc = kt(null), bl = null, Wn = null;
  function Na(e, t, n) {
    De(Zc, t._currentValue), t._currentValue = n;
  }
  function ea(e) {
    e._currentValue = Zc.current, nt(Zc);
  }
  function no(e, t, n) {
    for (; e !== null; ) {
      var i = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, i !== null && (i.childLanes |= t)) : i !== null && (i.childLanes & t) !== t && (i.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function $c(e, t, n, i) {
    var o = e.child;
    for (o !== null && (o.return = e); o !== null; ) {
      var c = o.dependencies;
      if (c !== null) {
        var m = o.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var E = c;
          c = o;
          for (var N = 0; N < t.length; N++)
            if (E.context === t[N]) {
              c.lanes |= n, E = c.alternate, E !== null && (E.lanes |= n), no(
                c.return,
                n,
                e
              ), i || (m = null);
              break e;
            }
          c = E.next;
        }
      } else if (o.tag === 18) {
        if (m = o.return, m === null) throw Error(s(341));
        m.lanes |= n, c = m.alternate, c !== null && (c.lanes |= n), no(m, n, e), m = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= n, m = o.alternate, m !== null && (m.lanes |= n), no(
          o.return,
          n,
          e
        ), m = o.child, m = m !== null ? m.sibling : null) : m = o.child;
      if (m !== null) m.return = o;
      else
        for (m = o; m !== null; ) {
          if (m === e) {
            m = null;
            break;
          }
          if (o = m.sibling, o !== null) {
            o.return = m.return, m = o;
            break;
          }
          m = m.return;
        }
      o = m;
    }
  }
  function Sl(e, t, n, i) {
    e = null;
    for (var o = t, c = !1; o !== null; ) {
      if (!c) {
        if ((o.flags & 524288) !== 0) c = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var m = o.alternate;
        if (m === null) throw Error(s(387));
        if (m = m.memoizedProps, m !== null) {
          var E = o.type;
          Ft(o.pendingProps.value, m.value) || (e !== null ? e.push(E) : e = [E]);
        }
      } else if (o === cl.current) {
        if (m = o.alternate, m === null) throw Error(s(387));
        m.memoizedState.memoizedState !== o.memoizedState.memoizedState && (e !== null ? e.push(Vi) : e = [Vi]);
      }
      o = o.return;
    }
    return e !== null && $c(
      t,
      e,
      n,
      i
    ), t.flags |= 262144, e !== null;
  }
  function ao(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!Ft(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function xl(e) {
    bl = e, Wn = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function bt(e) {
    return Hg(bl, e);
  }
  function lo(e, t) {
    return bl === null && xl(e), Hg(e, t);
  }
  function Hg(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Wn === null) {
      if (e === null) throw Error(s(308));
      Wn = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Wn = Wn.next = t;
    return n;
  }
  var ZT = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, i) {
        e.push(i);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, $T = a.unstable_scheduleCallback, FT = a.unstable_NormalPriority, at = {
    $$typeof: ae,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Fc() {
    return {
      controller: new ZT(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Or(e) {
    e.refCount--, e.refCount === 0 && $T(FT, function() {
      e.controller.abort();
    });
  }
  function Vg(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var i = t[e];
        n.indexOf(i) === -1 && n.push(i);
      }
    }
  }
  var Dr = null;
  function QT(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var Mr = null, Qc = 0, El = 0, pi = null;
  function IT(e, t) {
    if (Mr === null) {
      var n = Mr = [];
      Qc = 0, El = hd(), pi = {
        status: "pending",
        value: void 0,
        then: function(i) {
          n.push(i);
        }
      };
    }
    return Qc++, t.then(qg, qg), t;
  }
  function qg() {
    if (--Qc === 0 && (Dr = null, Mr !== null)) {
      pi !== null && (pi.status = "fulfilled");
      var e = Mr;
      Mr = null, El = 0, pi = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function JT(e, t) {
    var n = [], i = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        n.push(o);
      }
    };
    return e.then(
      function() {
        i.status = "fulfilled", i.value = t;
        for (var o = 0; o < n.length; o++) (0, n[o])(t);
      },
      function(o) {
        for (i.status = "rejected", i.reason = o, o = 0; o < n.length; o++)
          (0, n[o])(void 0);
      }
    ), i;
  }
  var Yg = re.S;
  re.S = function(e, t) {
    if (jy = Xt(), typeof t == "object" && t !== null && typeof t.then == "function" && IT(e, t), Dr !== null)
      for (var n = ji; n !== null; )
        Vg(n, Dr), n = n.next;
    if (n = e.types, n !== null) {
      for (var i = ji; i !== null; )
        Vg(i, n), i = i.next;
      if (El !== 0) {
        i = Dr, i === null && (i = Dr = []);
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          i.indexOf(c) === -1 && i.push(c);
        }
      }
    }
    Yg !== null && Yg(e, t);
  };
  var Tl = kt(null);
  function Ic() {
    var e = Tl.current;
    return e !== null ? e : Xe.pooledCache;
  }
  function io(e, t) {
    t === null ? De(Tl, Tl.current) : De(Tl, t.pool);
  }
  function Pg() {
    var e = Ic();
    return e === null ? null : { parent: at._currentValue, pool: e };
  }
  var gi = Error(s(460)), Jc = Error(s(474)), ro = Error(s(542)), so = { then: function() {
  } };
  function kg(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Gg(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(On, On), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Kg(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
      default:
        if (typeof t.status == "string") t.then(On, On);
        else {
          if (e = Xe, e !== null && 100 < e.shellSuspendCounter)
            throw Error(s(482));
          e = t, e.status = "pending", e.then(
            function(i) {
              if (t.status === "pending") {
                var o = t;
                o.status = "fulfilled", o.value = i;
              }
            },
            function(i) {
              if (t.status === "pending") {
                var o = t;
                o.status = "rejected", o.reason = i;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, Kg(e), e;
        }
        throw Al = t, gi;
    }
  }
  function Cl(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Al = n, gi) : n;
    }
  }
  var Al = null;
  function Xg() {
    if (Al === null) throw Error(s(459));
    var e = Al;
    return Al = null, e;
  }
  function Kg(e) {
    if (e === gi || e === ro)
      throw Error(s(483));
  }
  var vi = null, _r = 0;
  function oo(e) {
    var t = _r;
    return _r += 1, vi === null && (vi = []), Gg(vi, e, t);
  }
  function Oa(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function uo(e, t) {
    throw t.$$typeof === Z ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(
      s(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function Zg(e) {
    function t(L, _) {
      if (e) {
        var V = L.deletions;
        V === null ? (L.deletions = [_], L.flags |= 16) : V.push(_);
      }
    }
    function n(L, _) {
      if (!e) return null;
      for (; _ !== null; )
        t(L, _), _ = _.sibling;
      return null;
    }
    function i(L) {
      for (var _ = /* @__PURE__ */ new Map(); L !== null; )
        L.key === null ? _.set(L.index, L) : _.set(L.key, L), L = L.sibling;
      return _;
    }
    function o(L, _) {
      return L = In(L, _), L.index = 0, L.sibling = null, L;
    }
    function c(L, _, V) {
      return L.index = V, e ? (V = L.alternate, V !== null ? (V = V.index, V < _ ? (L.flags |= 2, _) : V) : (L.flags |= 134217730, _)) : (L.flags |= 1048576, _);
    }
    function m(L) {
      return e && L.alternate === null && (L.flags |= 134217730), L;
    }
    function E(L, _, V, Q) {
      return _ === null || _.tag !== 6 ? (_ = Pc(V, L.mode, Q), _.return = L, _) : (_ = o(_, V), _.return = L, _);
    }
    function N(L, _, V, Q) {
      var oe = V.type;
      return oe === se ? (L = k(
        L,
        _,
        V.props.children,
        Q,
        V.key
      ), Oa(L, V), L) : _ !== null && (_.elementType === oe || typeof oe == "object" && oe !== null && oe.$$typeof === F && Cl(oe) === _.type) ? (_ = o(_, V.props), Oa(_, V), _.return = L, _) : (_ = Js(
        V.type,
        V.key,
        V.props,
        null,
        L.mode,
        Q
      ), Oa(_, V), _.return = L, _);
    }
    function H(L, _, V, Q) {
      return _ === null || _.tag !== 4 || _.stateNode.containerInfo !== V.containerInfo || _.stateNode.implementation !== V.implementation ? (_ = kc(V, L.mode, Q), _.return = L, _) : (_ = o(_, V.children || []), _.return = L, _);
    }
    function k(L, _, V, Q, oe) {
      return _ === null || _.tag !== 7 ? (_ = vl(
        V,
        L.mode,
        Q,
        oe
      ), _.return = L, _) : (_ = o(_, V), _.return = L, _);
    }
    function I(L, _, V) {
      if (typeof _ == "string" && _ !== "" || typeof _ == "number" || typeof _ == "bigint")
        return _ = Pc(
          "" + _,
          L.mode,
          V
        ), _.return = L, _;
      if (typeof _ == "object" && _ !== null) {
        switch (_.$$typeof) {
          case le:
            return V = Js(
              _.type,
              _.key,
              _.props,
              null,
              L.mode,
              V
            ), Oa(V, _), V.return = L, V;
          case ee:
            return _ = kc(
              _,
              L.mode,
              V
            ), _.return = L, _;
          case F:
            return _ = Cl(_), I(L, _, V);
        }
        if (be(_) || J(_))
          return _ = vl(
            _,
            L.mode,
            V,
            null
          ), _.return = L, _;
        if (typeof _.then == "function")
          return I(L, oo(_), V);
        if (_.$$typeof === ae)
          return I(
            L,
            lo(L, _),
            V
          );
        uo(L, _);
      }
      return null;
    }
    function U(L, _, V, Q) {
      var oe = _ !== null ? _.key : null;
      if (typeof V == "string" && V !== "" || typeof V == "number" || typeof V == "bigint")
        return oe !== null ? null : E(L, _, "" + V, Q);
      if (typeof V == "object" && V !== null) {
        switch (V.$$typeof) {
          case le:
            return V.key === oe ? N(L, _, V, Q) : null;
          case ee:
            return V.key === oe ? H(L, _, V, Q) : null;
          case F:
            return V = Cl(V), U(L, _, V, Q);
        }
        if (be(V) || J(V))
          return oe !== null ? null : k(L, _, V, Q, null);
        if (typeof V.then == "function")
          return U(
            L,
            _,
            oo(V),
            Q
          );
        if (V.$$typeof === ae)
          return U(
            L,
            _,
            lo(L, V),
            Q
          );
        uo(L, V);
      }
      return null;
    }
    function Y(L, _, V, Q, oe) {
      if (typeof Q == "string" && Q !== "" || typeof Q == "number" || typeof Q == "bigint")
        return L = L.get(V) || null, E(_, L, "" + Q, oe);
      if (typeof Q == "object" && Q !== null) {
        switch (Q.$$typeof) {
          case le:
            return L = L.get(
              Q.key === null ? V : Q.key
            ) || null, N(_, L, Q, oe);
          case ee:
            return L = L.get(
              Q.key === null ? V : Q.key
            ) || null, H(_, L, Q, oe);
          case F:
            return Q = Cl(Q), Y(
              L,
              _,
              V,
              Q,
              oe
            );
        }
        if (be(Q) || J(Q))
          return L = L.get(V) || null, k(_, L, Q, oe, null);
        if (typeof Q.then == "function")
          return Y(
            L,
            _,
            V,
            oo(Q),
            oe
          );
        if (Q.$$typeof === ae)
          return Y(
            L,
            _,
            V,
            lo(_, Q),
            oe
          );
        uo(_, Q);
      }
      return null;
    }
    function ie(L, _, V, Q) {
      for (var oe = null, Oe = null, ge = _, Se = _ = 0, rt = null; ge !== null && Se < V.length; Se++) {
        ge.index > Se ? (rt = ge, ge = null) : rt = ge.sibling;
        var Me = U(
          L,
          ge,
          V[Se],
          Q
        );
        if (Me === null) {
          ge === null && (ge = rt);
          break;
        }
        e && ge && Me.alternate === null && t(L, ge), _ = c(Me, _, Se), Oe === null ? oe = Me : Oe.sibling = Me, Oe = Me, ge = rt;
      }
      if (Se === V.length)
        return n(L, ge), Ae && Jn(L, Se), oe;
      if (ge === null) {
        for (; Se < V.length; Se++)
          ge = I(L, V[Se], Q), ge !== null && (_ = c(
            ge,
            _,
            Se
          ), Oe === null ? oe = ge : Oe.sibling = ge, Oe = ge);
        return Ae && Jn(L, Se), oe;
      }
      for (ge = i(ge); Se < V.length; Se++)
        rt = Y(
          ge,
          L,
          Se,
          V[Se],
          Q
        ), rt !== null && (e && (Me = rt.alternate, Me !== null && ge.delete(Me.key === null ? Se : Me.key)), _ = c(
          rt,
          _,
          Se
        ), Oe === null ? oe = rt : Oe.sibling = rt, Oe = rt);
      return e && ge.forEach(function($a) {
        return t(L, $a);
      }), Ae && Jn(L, Se), oe;
    }
    function ce(L, _, V, Q) {
      if (V == null) throw Error(s(151));
      for (var oe = null, Oe = null, ge = _, Se = _ = 0, rt = null, Me = V.next(); ge !== null && !Me.done; Se++, Me = V.next()) {
        ge.index > Se ? (rt = ge, ge = null) : rt = ge.sibling;
        var $a = U(L, ge, Me.value, Q);
        if ($a === null) {
          ge === null && (ge = rt);
          break;
        }
        e && ge && $a.alternate === null && t(L, ge), _ = c($a, _, Se), Oe === null ? oe = $a : Oe.sibling = $a, Oe = $a, ge = rt;
      }
      if (Me.done)
        return n(L, ge), Ae && Jn(L, Se), oe;
      if (ge === null) {
        for (; !Me.done; Se++, Me = V.next())
          Me = I(L, Me.value, Q), Me !== null && (_ = c(Me, _, Se), Oe === null ? oe = Me : Oe.sibling = Me, Oe = Me);
        return Ae && Jn(L, Se), oe;
      }
      for (ge = i(ge); !Me.done; Se++, Me = V.next())
        Me = Y(ge, L, Se, Me.value, Q), Me !== null && (e && (rt = Me.alternate, rt !== null && ge.delete(
          rt.key === null ? Se : rt.key
        )), _ = c(Me, _, Se), Oe === null ? oe = Me : Oe.sibling = Me, Oe = Me);
      return e && ge.forEach(function(_A) {
        return t(L, _A);
      }), Ae && Jn(L, Se), oe;
    }
    function Te(L, _, V, Q) {
      if (typeof V == "object" && V !== null && V.type === se && V.key === null && V.props.ref === void 0 && (V = V.props.children), typeof V == "object" && V !== null) {
        switch (V.$$typeof) {
          case le:
            e: {
              for (var oe = V.key; _ !== null; ) {
                if (_.key === oe) {
                  if (oe = V.type, oe === se) {
                    if (_.tag === 7) {
                      n(
                        L,
                        _.sibling
                      ), Q = o(
                        _,
                        V.props.children
                      ), Oa(Q, V), Q.return = L, L = Q;
                      break e;
                    }
                  } else if (_.elementType === oe || typeof oe == "object" && oe !== null && oe.$$typeof === F && Cl(oe) === _.type) {
                    n(
                      L,
                      _.sibling
                    ), Q = o(_, V.props), Oa(Q, V), Q.return = L, L = Q;
                    break e;
                  }
                  n(L, _);
                  break;
                } else t(L, _);
                _ = _.sibling;
              }
              V.type === se ? (Q = vl(
                V.props.children,
                L.mode,
                Q,
                V.key
              ), Oa(Q, V), Q.return = L, L = Q) : (Q = Js(
                V.type,
                V.key,
                V.props,
                null,
                L.mode,
                Q
              ), Oa(Q, V), Q.return = L, L = Q);
            }
            return m(L);
          case ee:
            e: {
              for (oe = V.key; _ !== null; ) {
                if (_.key === oe)
                  if (_.tag === 4 && _.stateNode.containerInfo === V.containerInfo && _.stateNode.implementation === V.implementation) {
                    n(
                      L,
                      _.sibling
                    ), Q = o(_, V.children || []), Q.return = L, L = Q;
                    break e;
                  } else {
                    n(L, _);
                    break;
                  }
                else t(L, _);
                _ = _.sibling;
              }
              Q = kc(V, L.mode, Q), Q.return = L, L = Q;
            }
            return m(L);
          case F:
            return V = Cl(V), Te(
              L,
              _,
              V,
              Q
            );
        }
        if (be(V))
          return ie(
            L,
            _,
            V,
            Q
          );
        if (J(V)) {
          if (oe = J(V), typeof oe != "function") throw Error(s(150));
          return V = oe.call(V), ce(
            L,
            _,
            V,
            Q
          );
        }
        if (typeof V.then == "function")
          return Te(
            L,
            _,
            oo(V),
            Q
          );
        if (V.$$typeof === ae)
          return Te(
            L,
            _,
            lo(L, V),
            Q
          );
        uo(L, V);
      }
      return typeof V == "string" && V !== "" || typeof V == "number" || typeof V == "bigint" ? (V = "" + V, _ !== null && _.tag === 6 ? (n(L, _.sibling), Q = o(_, V), Q.return = L, L = Q) : (n(L, _), Q = Pc(V, L.mode, Q), Q.return = L, L = Q), m(L)) : n(L, _);
    }
    return function(L, _, V, Q) {
      try {
        _r = 0;
        var oe = Te(
          L,
          _,
          V,
          Q
        );
        return vi = null, oe;
      } catch (ge) {
        if (ge === gi || ge === ro) throw ge;
        var Oe = zt(29, ge, null, L.mode);
        return Oe.lanes = Q, Oe.return = L, Oe;
      } finally {
      }
    };
  }
  var wl = Zg(!0), $g = Zg(!1), Da = !1;
  function Wc(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function ef(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function Ma(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function _a(e, t, n) {
    var i = e.updateQueue;
    if (i === null) return null;
    if (i = i.shared, (Ue & 2) !== 0) {
      var o = i.pending;
      return o === null ? t.next = t : (t.next = o.next, o.next = t), i.pending = t, t = Is(e), Mg(e, null, n), t;
    }
    return Qs(e, i, t, n), Is(e);
  }
  function jr(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var i = t.lanes;
      i &= e.pendingLanes, n |= i, t.lanes = n, Up(e, n);
    }
  }
  function tf(e, t) {
    var n = e.updateQueue, i = e.alternate;
    if (i !== null && (i = i.updateQueue, n === i)) {
      var o = null, c = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var m = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          c === null ? o = c = m : c = c.next = m, n = n.next;
        } while (n !== null);
        c === null ? o = c = t : c = c.next = t;
      } else o = c = t;
      n = {
        baseState: i.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: c,
        shared: i.shared,
        callbacks: i.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var nf = !1;
  function zr() {
    if (nf) {
      var e = pi;
      if (e !== null) throw e;
    }
  }
  function Ur(e, t, n, i) {
    nf = !1;
    var o = e.updateQueue;
    Da = !1;
    var c = o.firstBaseUpdate, m = o.lastBaseUpdate, E = o.shared.pending;
    if (E !== null) {
      o.shared.pending = null;
      var N = E, H = N.next;
      N.next = null, m === null ? c = H : m.next = H, m = N;
      var k = e.alternate;
      k !== null && (k = k.updateQueue, E = k.lastBaseUpdate, E !== m && (E === null ? k.firstBaseUpdate = H : E.next = H, k.lastBaseUpdate = N));
    }
    if (c !== null) {
      var I = o.baseState;
      m = 0, k = H = N = null, E = c;
      do {
        var U = E.lane & -536870913, Y = U !== E.lane;
        if (Y ? (Ne & U) === U : (i & U) === U) {
          U !== 0 && U === El && (nf = !0), k !== null && (k = k.next = {
            lane: 0,
            tag: E.tag,
            payload: E.payload,
            callback: null,
            next: null
          });
          e: {
            var ie = e, ce = E;
            U = t;
            var Te = n;
            switch (ce.tag) {
              case 1:
                if (ie = ce.payload, typeof ie == "function") {
                  I = ie.call(Te, I, U);
                  break e;
                }
                I = ie;
                break e;
              case 3:
                ie.flags = ie.flags & -65537 | 128;
              case 0:
                if (ie = ce.payload, U = typeof ie == "function" ? ie.call(Te, I, U) : ie, U == null) break e;
                I = z({}, I, U);
                break e;
              case 2:
                Da = !0;
            }
          }
          U = E.callback, U !== null && (e.flags |= 64, Y && (e.flags |= 8192), Y = o.callbacks, Y === null ? o.callbacks = [U] : Y.push(U));
        } else
          Y = {
            lane: U,
            tag: E.tag,
            payload: E.payload,
            callback: E.callback,
            next: null
          }, k === null ? (H = k = Y, N = I) : k = k.next = Y, m |= U;
        if (E = E.next, E === null) {
          if (E = o.shared.pending, E === null)
            break;
          Y = E, E = Y.next, Y.next = null, o.lastBaseUpdate = Y, o.shared.pending = null;
        }
      } while (!0);
      k === null && (N = I), o.baseState = N, o.firstBaseUpdate = H, o.lastBaseUpdate = k, c === null && (o.shared.lanes = 0), Va |= m, e.lanes = m, e.memoizedState = I;
    }
  }
  function Fg(e, t) {
    if (typeof e != "function")
      throw Error(s(191, e));
    e.call(t);
  }
  function Qg(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        Fg(n[e], t);
  }
  var ja = kt(null), co = kt(0);
  function Ig(e, t) {
    e = ia, De(co, e), De(ja, t), ia = e | t.baseLanes;
  }
  function af() {
    De(co, ia), De(ja, ja.current);
  }
  function lf() {
    ia = co.current, nt(ja), nt(co);
  }
  var St = kt(null), At = null;
  function za(e) {
    var t = e.alternate;
    De(xt, xt.current & 1), De(St, e), At === null && (t === null || ja.current !== null || t.memoizedState !== null) && (At = e);
  }
  function rf(e) {
    De(xt, xt.current), De(St, e), At === null && (At = e);
  }
  function Jg(e) {
    e.tag === 22 ? (De(xt, xt.current), De(St, e), At === null && (At = e)) : Ua();
  }
  function Ua() {
    De(xt, xt.current), De(St, St.current);
  }
  function Qt(e) {
    nt(St), At === e && (At = null), nt(xt);
  }
  var xt = kt(0);
  function Br(e, t) {
    De(St, St.current), De(xt, t);
  }
  function sf(e) {
    nt(xt), nt(St), At === e && (At = null);
  }
  function fo(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || Od(n) || Dd(n)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var ta = 0, Ee = null, Pe = null, lt = null, ho = !1, yi = !1, Rl = !1, mo = 0, Lr = 0, bi = null, WT = 0;
  function Ie() {
    throw Error(s(321));
  }
  function of(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!Ft(e[n], t[n])) return !1;
    return !0;
  }
  function uf(e, t, n, i, o, c) {
    return ta = c, Ee = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, re.H = e === null || e.memoizedState === null ? Uv : Bv, Rl = !1, c = n(i, o), Rl = !1, yi && (c = ev(
      t,
      n,
      i,
      o
    )), Wg(e), c;
  }
  function Wg(e) {
    re.H = xo;
    var t = Pe !== null && Pe.next !== null;
    if (ta = 0, lt = Pe = Ee = null, ho = !1, Lr = 0, bi = null, t) throw Error(s(300));
    e === null || it || (e = e.dependencies, e !== null && ao(e) && (it = !0));
  }
  function ev(e, t, n, i) {
    Ee = e;
    var o = 0;
    do {
      if (yi && (bi = null), Lr = 0, yi = !1, 25 <= o) throw Error(s(301));
      if (o += 1, lt = Pe = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      re.H = sC, c = t(n, i);
    } while (yi);
    return c;
  }
  function eC() {
    var e = re.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Hr(t) : t, e = e.useState()[0], (Pe !== null ? Pe.memoizedState : null) !== e && (Ee.flags |= 1024), t;
  }
  function cf() {
    var e = mo !== 0;
    return mo = 0, e;
  }
  function ff(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function df(e) {
    if (ho) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      ho = !1;
    }
    ta = 0, lt = Pe = Ee = null, yi = !1, Lr = mo = 0, bi = null;
  }
  function Nt() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return lt === null ? Ee.memoizedState = lt = e : lt = lt.next = e, lt;
  }
  function tt() {
    if (Pe === null) {
      var e = Ee.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Pe.next;
    var t = lt === null ? Ee.memoizedState : lt.next;
    if (t !== null)
      lt = t, Pe = e;
    else {
      if (e === null)
        throw Ee.alternate === null ? Error(s(467)) : Error(s(310));
      Pe = e, e = {
        memoizedState: Pe.memoizedState,
        baseState: Pe.baseState,
        baseQueue: Pe.baseQueue,
        queue: Pe.queue,
        next: null
      }, lt === null ? Ee.memoizedState = lt = e : lt = lt.next = e;
    }
    return lt;
  }
  function po() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Hr(e) {
    var t = Lr;
    return Lr += 1, bi === null && (bi = []), e = Gg(bi, e, t), t = Ee, (lt === null ? t.memoizedState : lt.next) === null && (t = t.alternate, re.H = t === null || t.memoizedState === null ? Uv : Bv), e;
  }
  function go(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Hr(e);
      if (e.$$typeof === X) return;
      if (e.$$typeof === ae) return bt(e);
    }
    throw Error(s(438, String(e)));
  }
  function hf(e) {
    var t = null, n = Ee.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var i = Ee.alternate;
      i !== null && (i = i.updateQueue, i !== null && (i = i.memoCache, i != null && (t = {
        data: i.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = po(), Ee.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), i = 0; i < e; i++)
        n[i] = ye;
    return t.index++, n;
  }
  function na(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function vo(e) {
    var t = tt();
    return mf(t, Pe, e);
  }
  function mf(e, t, n) {
    var i = e.queue;
    if (i === null) throw Error(s(311));
    i.lastRenderedReducer = n;
    var o = e.baseQueue, c = i.pending;
    if (c !== null) {
      if (o !== null) {
        var m = o.next;
        o.next = c.next, c.next = m;
      }
      t.baseQueue = o = c, i.pending = null;
    }
    if (c = e.baseState, o === null) e.memoizedState = c;
    else {
      t = o.next;
      var E = m = null, N = null, H = t, k = !1;
      do {
        var I = H.lane & -536870913;
        if (I !== H.lane ? (Ne & I) === I : (ta & I) === I) {
          var U = H.revertLane;
          if (U === 0)
            N !== null && (N = N.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: H.action,
              hasEagerState: H.hasEagerState,
              eagerState: H.eagerState,
              next: null
            }), I === El && (k = !0);
          else if ((ta & U) === U) {
            H = H.next, U === El && (k = !0);
            continue;
          } else
            I = {
              lane: 0,
              revertLane: H.revertLane,
              gesture: null,
              action: H.action,
              hasEagerState: H.hasEagerState,
              eagerState: H.eagerState,
              next: null
            }, N === null ? (E = N = I, m = c) : N = N.next = I, Ee.lanes |= U, Va |= U;
          I = H.action, Rl && n(c, I), c = H.hasEagerState ? H.eagerState : n(c, I);
        } else
          U = {
            lane: I,
            revertLane: H.revertLane,
            gesture: H.gesture,
            action: H.action,
            hasEagerState: H.hasEagerState,
            eagerState: H.eagerState,
            next: null
          }, N === null ? (E = N = U, m = c) : N = N.next = U, Ee.lanes |= I, Va |= I;
        H = H.next;
      } while (H !== null && H !== t);
      if (N === null ? m = c : N.next = E, !Ft(c, e.memoizedState) && (it = !0, k && (n = pi, n !== null)))
        throw n;
      e.memoizedState = c, e.baseState = m, e.baseQueue = N, i.lastRenderedState = c;
    }
    return o === null && (i.lanes = 0), [e.memoizedState, i.dispatch];
  }
  function pf(e) {
    var t = tt(), n = t.queue;
    if (n === null) throw Error(s(311));
    n.lastRenderedReducer = e;
    var i = n.dispatch, o = n.pending, c = t.memoizedState;
    if (o !== null) {
      n.pending = null;
      var m = o = o.next;
      do
        c = e(c, m.action), m = m.next;
      while (m !== o);
      Ft(c, t.memoizedState) || (it = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), n.lastRenderedState = c;
    }
    return [c, i];
  }
  function tv(e, t, n) {
    var i = Ee, o = tt(), c = Ae;
    if (c) {
      if (n === void 0) throw Error(s(407));
      n = n();
    } else n = t();
    var m = !Ft(
      (Pe || o).memoizedState,
      n
    );
    if (m && (o.memoizedState = n, it = !0), o = o.queue, yf(lv.bind(null, i, o, e), [
      e
    ]), e = o.getSnapshot !== t || m || lt !== null && (lt.memoizedState.tag & 1) !== 0, Si(
      e ? 9 : 8,
      { destroy: void 0 },
      av.bind(null, i, o, n, t),
      null
    ), e) {
      if (i.flags |= 2048, Xe === null) throw Error(s(349));
      c || (ta & 127) !== 0 || nv(i, t, n);
    }
    return n;
  }
  function nv(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Ee.updateQueue, t === null ? (t = po(), Ee.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function av(e, t, n, i) {
    t.value = n, t.getSnapshot = i, iv(t) && rv(e);
  }
  function lv(e, t, n) {
    return n(function() {
      iv(t) && rv(e);
    });
  }
  function iv(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !Ft(e, n);
    } catch {
      return !0;
    }
  }
  function rv(e) {
    var t = gl(e, 2);
    t !== null && Ht(t, e, 2);
  }
  function gf(e) {
    var t = Nt();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Rl) {
        Ea(!0);
        try {
          n();
        } finally {
          Ea(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: na,
      lastRenderedState: e
    }, t;
  }
  function sv(e, t, n, i) {
    return e.baseState = n, mf(
      e,
      Pe,
      typeof i == "function" ? i : na
    );
  }
  function tC(e, t, n, i, o) {
    if (So(e)) throw Error(s(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: o,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(m) {
          c.listeners.push(m);
        }
      };
      re.T !== null ? n(!0) : c.isTransition = !1, i(c), n = t.pending, n === null ? (c.next = t.pending = c, ov(t, c)) : (c.next = n.next, t.pending = n.next = c);
    }
  }
  function ov(e, t) {
    var n = t.action, i = t.payload, o = e.state;
    if (t.isTransition) {
      var c = re.T, m = {};
      m.types = c !== null ? c.types : null, re.T = m;
      try {
        var E = n(o, i), N = re.S;
        N !== null && N(m, E), uv(e, t, E);
      } catch (H) {
        vf(e, t, H);
      } finally {
        c !== null && m.types !== null && (c.types = m.types), re.T = c;
      }
    } else
      try {
        c = n(o, i), uv(e, t, c);
      } catch (H) {
        vf(e, t, H);
      }
  }
  function uv(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(i) {
        cv(e, t, i);
      },
      function(i) {
        return vf(e, t, i);
      }
    ) : cv(e, t, n);
  }
  function cv(e, t, n) {
    t.status = "fulfilled", t.value = n, fv(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, ov(e, n)));
  }
  function vf(e, t, n) {
    var i = e.pending;
    if (e.pending = null, i !== null) {
      i = i.next;
      do
        t.status = "rejected", t.reason = n, fv(t), t = t.next;
      while (t !== i);
    }
    e.action = null;
  }
  function fv(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function dv(e, t) {
    return t;
  }
  function hv(e, t) {
    if (Ae) {
      var n = Xe.formState;
      if (n !== null) {
        e: {
          var i = Ee;
          if (Ae) {
            if (Ze) {
              t: {
                for (var o = Ze, c = fn; o.nodeType !== 8; ) {
                  if (!c) {
                    o = null;
                    break t;
                  }
                  if (o = hn(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break t;
                  }
                }
                c = o.data, o = c === "F!" || c === "F" ? o : null;
              }
              if (o) {
                Ze = hn(
                  o.nextSibling
                ), i = o.data === "F!";
                break e;
              }
            }
            Ra(i);
          }
          i = !1;
        }
        i && (t = n[0]);
      }
    }
    return n = Nt(), n.memoizedState = n.baseState = t, i = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: dv,
      lastRenderedState: t
    }, n.queue = i, n = _v.bind(
      null,
      Ee,
      i
    ), i.dispatch = n, i = gf(!1), c = Tf.bind(
      null,
      Ee,
      !1,
      i.queue
    ), i = Nt(), o = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, i.queue = o, n = tC.bind(
      null,
      Ee,
      o,
      c,
      n
    ), o.dispatch = n, i.memoizedState = e, [t, n, !1];
  }
  function mv(e) {
    var t = tt();
    return pv(t, Pe, e);
  }
  function pv(e, t, n) {
    if (t = mf(
      e,
      t,
      dv
    )[0], e = vo(na)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var i = Hr(t);
      } catch (m) {
        throw m === gi ? ro : m;
      }
    else i = t;
    t = tt();
    var o = t.queue, c = o.dispatch;
    return n !== t.memoizedState && (Ee.flags |= 2048, Si(
      9,
      { destroy: void 0 },
      nC.bind(null, o, n),
      null
    )), [i, c, e];
  }
  function nC(e, t) {
    e.action = t;
  }
  function gv(e) {
    var t = tt(), n = Pe;
    if (n !== null)
      return pv(t, n, e);
    tt(), t = t.memoizedState, n = tt();
    var i = n.queue.dispatch;
    return n.memoizedState = e, [t, i, !1];
  }
  function Si(e, t, n, i) {
    return e = { tag: e, create: n, deps: i, inst: t, next: null }, t = Ee.updateQueue, t === null && (t = po(), Ee.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (i = n.next, n.next = e, e.next = i, t.lastEffect = e), e;
  }
  function vv() {
    return tt().memoizedState;
  }
  function yo(e, t, n, i) {
    var o = Nt();
    Ee.flags |= e, o.memoizedState = Si(
      1 | t,
      { destroy: void 0 },
      n,
      i === void 0 ? null : i
    );
  }
  function bo(e, t, n, i) {
    var o = tt();
    i = i === void 0 ? null : i;
    var c = o.memoizedState.inst;
    Pe !== null && i !== null && of(i, Pe.memoizedState.deps) ? o.memoizedState = Si(t, c, n, i) : (Ee.flags |= e, o.memoizedState = Si(
      1 | t,
      c,
      n,
      i
    ));
  }
  function yv(e, t) {
    yo(8390656, 8, e, t);
  }
  function yf(e, t) {
    bo(2048, 8, e, t);
  }
  function aC(e) {
    Ee.flags |= 4;
    var t = Ee.updateQueue;
    if (t === null)
      t = po(), Ee.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function bv(e) {
    var t = tt().memoizedState;
    return aC({ ref: t, nextImpl: e }), function() {
      if ((Ue & 2) !== 0) throw Error(s(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Sv(e, t) {
    return bo(4, 2, e, t);
  }
  function xv(e, t) {
    return bo(4, 4, e, t);
  }
  function Ev(e, t) {
    if (typeof t == "function") {
      e = e();
      var n = t(e);
      return function() {
        typeof n == "function" ? n() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function Tv(e, t, n) {
    n = n != null ? n.concat([e]) : null, bo(4, 4, Ev.bind(null, t, e), n);
  }
  function bf() {
  }
  function Cv(e, t) {
    var n = tt();
    t = t === void 0 ? null : t;
    var i = n.memoizedState;
    return t !== null && of(t, i[1]) ? i[0] : (n.memoizedState = [e, t], e);
  }
  function Av(e, t) {
    var n = tt();
    t = t === void 0 ? null : t;
    var i = n.memoizedState;
    if (t !== null && of(t, i[1]))
      return i[0];
    if (i = e(), Rl) {
      Ea(!0);
      try {
        e();
      } finally {
        Ea(!1);
      }
    }
    return n.memoizedState = [i, t], i;
  }
  function Sf(e, t, n) {
    return n === void 0 || (ta & 1073741824) !== 0 && (Ne & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = Uy(), Ee.lanes |= e, Va |= e, n);
  }
  function wv(e, t, n, i) {
    return Ft(n, t) ? n : ja.current !== null ? (e = Sf(e, n, i), Ft(e, t) || (it = !0), e) : (ta & 106) === 0 || (ta & 1073741824) !== 0 && (Ne & 261930) === 0 ? (it = !0, e.memoizedState = n) : (e = Uy(), Ee.lanes |= e, Va |= e, t);
  }
  function Rv(e, t, n, i, o) {
    var c = pe.p;
    pe.p = c !== 0 && 8 > c ? c : 8;
    var m = re.T, E = {};
    E.types = m !== null ? m.types : null, re.T = E, Tf(e, !1, t, n);
    try {
      var N = o(), H = re.S;
      if (H !== null && H(E, N), N !== null && typeof N == "object" && typeof N.then == "function") {
        var k = JT(
          N,
          i
        );
        Vr(
          e,
          t,
          k,
          en(e)
        );
      } else
        Vr(
          e,
          t,
          i,
          en(e)
        );
    } catch (I) {
      Vr(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: I },
        en()
      );
    } finally {
      pe.p = c, m !== null && E.types !== null && (m.types = E.types), re.T = m;
    }
  }
  function lC() {
  }
  function xf(e, t, n, i) {
    if (e.tag !== 5) throw Error(s(476));
    var o = Nv(e).queue;
    Rv(
      e,
      o,
      t,
      Ge,
      n === null ? lC : function() {
        return Ov(e), n(i);
      }
    );
  }
  function Nv(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Ge,
      baseState: Ge,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: na,
        lastRenderedState: Ge
      },
      next: null
    };
    var n = {};
    return t.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: na,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Ov(e) {
    var t = Nv(e);
    t.next === null && (t = e.alternate.memoizedState), Vr(
      e,
      t.next.queue,
      {},
      en()
    );
  }
  function Ef() {
    return bt(Vi);
  }
  function Dv() {
    return tt().memoizedState;
  }
  function Mv() {
    return tt().memoizedState;
  }
  function iC(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = en();
          e = Ma(n);
          var i = _a(t, e, n);
          i !== null && (Ht(i, t, n), jr(i, t, n)), t = { cache: Fc() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function rC(e, t, n) {
    var i = en();
    n = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, So(e) ? jv(t, n) : (n = qc(e, t, n, i), n !== null && (Ht(n, e, i), zv(n, t, i)));
  }
  function _v(e, t, n) {
    var i = en();
    Vr(e, t, n, i);
  }
  function Vr(e, t, n, i) {
    var o = {
      lane: i,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (So(e)) jv(t, o);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var m = t.lastRenderedState, E = c(m, n);
          if (o.hasEagerState = !0, o.eagerState = E, Ft(E, m))
            return Qs(e, t, o, 0), Xe === null && Fs(), !1;
        } catch {
        } finally {
        }
      if (n = qc(e, t, o, i), n !== null)
        return Ht(n, e, i), zv(n, t, i), !0;
    }
    return !1;
  }
  function Tf(e, t, n, i) {
    if (i = {
      lane: 2,
      revertLane: hd(),
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, So(e)) {
      if (t) throw Error(s(479));
    } else
      t = qc(
        e,
        n,
        i,
        2
      ), t !== null && Ht(t, e, 2);
  }
  function So(e) {
    var t = e.alternate;
    return e === Ee || t !== null && t === Ee;
  }
  function jv(e, t) {
    yi = ho = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function zv(e, t, n) {
    if ((n & 4194048) !== 0) {
      var i = t.lanes;
      i &= e.pendingLanes, n |= i, t.lanes = n, Up(e, n);
    }
  }
  var xo = {
    readContext: bt,
    use: go,
    useCallback: Ie,
    useContext: Ie,
    useEffect: Ie,
    useImperativeHandle: Ie,
    useLayoutEffect: Ie,
    useInsertionEffect: Ie,
    useMemo: Ie,
    useReducer: Ie,
    useRef: Ie,
    useState: Ie,
    useDebugValue: Ie,
    useDeferredValue: Ie,
    useTransition: Ie,
    useSyncExternalStore: Ie,
    useId: Ie,
    useHostTransitionStatus: Ie,
    useFormState: Ie,
    useActionState: Ie,
    useOptimistic: Ie,
    useMemoCache: Ie,
    useCacheRefresh: Ie,
    useEffectEvent: Ie
  }, Uv = {
    readContext: bt,
    use: go,
    useCallback: function(e, t) {
      return Nt().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: bt,
    useEffect: yv,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, yo(
        4194308,
        4,
        Ev.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return yo(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      yo(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = Nt();
      t = t === void 0 ? null : t;
      var i = e();
      if (Rl) {
        Ea(!0);
        try {
          e();
        } finally {
          Ea(!1);
        }
      }
      return n.memoizedState = [i, t], i;
    },
    useReducer: function(e, t, n) {
      var i = Nt();
      if (n !== void 0) {
        var o = n(t);
        if (Rl) {
          Ea(!0);
          try {
            n(t);
          } finally {
            Ea(!1);
          }
        }
      } else o = t;
      return i.memoizedState = i.baseState = o, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: o
      }, i.queue = e, e = e.dispatch = rC.bind(
        null,
        Ee,
        e
      ), [i.memoizedState, e];
    },
    useRef: function(e) {
      var t = Nt();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = gf(e);
      var t = e.queue, n = _v.bind(null, Ee, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: bf,
    useDeferredValue: function(e, t) {
      var n = Nt();
      return Sf(n, e, t);
    },
    useTransition: function() {
      var e = gf(!1);
      return e = Rv.bind(
        null,
        Ee,
        e.queue,
        !0,
        !1
      ), Nt().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var i = Ee, o = Nt();
      if (Ae) {
        if (n === void 0)
          throw Error(s(407));
        n = n();
      } else {
        if (n = t(), Xe === null)
          throw Error(s(349));
        (Ne & 127) !== 0 || nv(i, t, n);
      }
      o.memoizedState = n;
      var c = { value: n, getSnapshot: t };
      return o.queue = c, yv(lv.bind(null, i, c, e), [
        e
      ]), i.flags |= 2048, Si(
        9,
        { destroy: void 0 },
        av.bind(
          null,
          i,
          c,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = Nt(), t = Xe.identifierPrefix;
      if (Ae) {
        var n = Mn, i = Dn;
        n = (i & ~(1 << 32 - Zt(i) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = mo++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = WT++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Ef,
    useFormState: hv,
    useActionState: hv,
    useOptimistic: function(e) {
      var t = Nt();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = Tf.bind(
        null,
        Ee,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: hf,
    useCacheRefresh: function() {
      return Nt().memoizedState = iC.bind(
        null,
        Ee
      );
    },
    useEffectEvent: function(e) {
      var t = Nt(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Ue & 2) !== 0)
          throw Error(s(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, Bv = {
    readContext: bt,
    use: go,
    useCallback: Cv,
    useContext: bt,
    useEffect: yf,
    useImperativeHandle: Tv,
    useInsertionEffect: Sv,
    useLayoutEffect: xv,
    useMemo: Av,
    useReducer: vo,
    useRef: vv,
    useState: function() {
      return vo(na);
    },
    useDebugValue: bf,
    useDeferredValue: function(e, t) {
      var n = tt();
      return wv(
        n,
        Pe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = vo(na)[0], t = tt().memoizedState;
      return [
        typeof e == "boolean" ? e : Hr(e),
        t
      ];
    },
    useSyncExternalStore: tv,
    useId: Dv,
    useHostTransitionStatus: Ef,
    useFormState: mv,
    useActionState: mv,
    useOptimistic: function(e, t) {
      var n = tt();
      return sv(n, Pe, e, t);
    },
    useMemoCache: hf,
    useCacheRefresh: Mv,
    useEffectEvent: bv
  }, sC = {
    readContext: bt,
    use: go,
    useCallback: Cv,
    useContext: bt,
    useEffect: yf,
    useImperativeHandle: Tv,
    useInsertionEffect: Sv,
    useLayoutEffect: xv,
    useMemo: Av,
    useReducer: pf,
    useRef: vv,
    useState: function() {
      return pf(na);
    },
    useDebugValue: bf,
    useDeferredValue: function(e, t) {
      var n = tt();
      return Pe === null ? Sf(n, e, t) : wv(
        n,
        Pe.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = pf(na)[0], t = tt().memoizedState;
      return [
        typeof e == "boolean" ? e : Hr(e),
        t
      ];
    },
    useSyncExternalStore: tv,
    useId: Dv,
    useHostTransitionStatus: Ef,
    useFormState: gv,
    useActionState: gv,
    useOptimistic: function(e, t) {
      var n = tt();
      return Pe !== null ? sv(n, Pe, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: hf,
    useCacheRefresh: Mv,
    useEffectEvent: bv
  };
  function Cf(e, t, n, i) {
    t = e.memoizedState, n = n(i, t), n = n == null ? t : z({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var Af = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var i = en(), o = Ma(i);
      o.payload = t, n != null && (o.callback = n), t = _a(e, o, i), t !== null && (Ht(t, e, i), jr(t, e, i));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var i = en(), o = Ma(i);
      o.tag = 1, o.payload = t, n != null && (o.callback = n), t = _a(e, o, i), t !== null && (Ht(t, e, i), jr(t, e, i));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = en(), i = Ma(n);
      i.tag = 2, t != null && (i.callback = t), t = _a(e, i, n), t !== null && (Ht(t, e, n), jr(t, e, n));
    }
  };
  function Lv(e, t, n, i, o, c, m) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(i, c, m) : t.prototype && t.prototype.isPureReactComponent ? !Ar(n, i) || !Ar(o, c) : !0;
  }
  function Hv(e, t, n, i) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, i), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, i), t.state !== e && Af.enqueueReplaceState(t, t.state, null);
  }
  function Nl(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var i in t)
        i !== "ref" && (n[i] = t[i]);
    }
    if (e = e.defaultProps) {
      n === t && (n = z({}, n));
      for (var o in e)
        n[o] === void 0 && (n[o] = e[o]);
    }
    return n;
  }
  function Vv(e) {
    $s(e);
  }
  function qv(e) {
    console.error(e);
  }
  function Yv(e) {
    $s(e);
  }
  function Eo(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (i) {
      setTimeout(function() {
        throw i;
      });
    }
  }
  function Pv(e, t, n) {
    try {
      var i = e.onCaughtError;
      i(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function wf(e, t, n) {
    return n = Ma(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Eo(e, t);
    }, n;
  }
  function kv(e) {
    return e = Ma(e), e.tag = 3, e;
  }
  function Gv(e, t, n, i) {
    var o = n.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var c = i.value;
      e.payload = function() {
        return o(c);
      }, e.callback = function() {
        Pv(t, n, i);
      };
    }
    var m = n.stateNode;
    m !== null && typeof m.componentDidCatch == "function" && (e.callback = function() {
      Pv(t, n, i), typeof o != "function" && (qa === null ? qa = /* @__PURE__ */ new Set([this]) : qa.add(this));
      var E = i.stack;
      this.componentDidCatch(i.value, {
        componentStack: E !== null ? E : ""
      });
    });
  }
  function oC(e, t, n, i, o) {
    if (n.flags |= 32768, i !== null && typeof i == "object" && typeof i.then == "function") {
      if (t = n.alternate, t !== null && Sl(
        t,
        n,
        o,
        !0
      ), n = St.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return At === null ? ko() : n.alternate === null && Je === 0 && (Je = 3), n.flags &= -257, n.flags |= 65536, n.lanes = o, i === so ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([i]) : t.add(i), cd(e, i, o)), !1;
          case 22:
            return n.flags |= 65536, i === so ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([i])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([i]) : n.add(i)), cd(e, i, o)), !1;
        }
        throw Error(s(435, n.tag));
      }
      return cd(e, i, o), ko(), !1;
    }
    if (Ae)
      return t = St.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = o, i !== Xc && (e = Error(s(422), { cause: i }), Nr(on(e, n)))) : (i !== Xc && (t = Error(s(423), {
        cause: i
      }), Nr(
        on(t, n)
      )), e = e.current.alternate, e.flags |= 65536, o &= -o, e.lanes |= o, i = on(i, n), o = wf(
        e.stateNode,
        i,
        o
      ), tf(e, o), Je !== 4 && (Je = 2)), !1;
    var c = Error(s(520), { cause: i });
    if (c = on(c, n), Zr === null ? Zr = [c] : Zr.push(c), Je !== 4 && (Je = 2), t === null) return !0;
    i = on(i, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = o & -o, n.lanes |= e, e = wf(n.stateNode, i, e), tf(n, e), !1;
        case 1:
          if (t = n.type, c = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (qa === null || !qa.has(c))))
            return n.flags |= 65536, o &= -o, n.lanes |= o, o = kv(o), Gv(
              o,
              e,
              n,
              i
            ), tf(n, o), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Rf = Error(s(461)), it = !1;
  function ct(e, t, n, i) {
    t.child = e === null ? $g(t, null, n, i) : wl(
      t,
      e.child,
      n,
      i
    );
  }
  function Xv(e, t, n, i, o) {
    n = n.render;
    var c = t.ref;
    if ("ref" in i) {
      var m = {};
      for (var E in i)
        E !== "ref" && (m[E] = i[E]);
    } else m = i;
    return xl(t), i = uf(
      e,
      t,
      n,
      m,
      c,
      o
    ), E = cf(), e !== null && !it ? (ff(e, t, o), aa(e, t, o)) : (Ae && E && eo(t), t.flags |= 1, ct(e, t, i, o), t.child);
  }
  function Kv(e, t, n, i, o) {
    if (e === null) {
      var c = n.type;
      return typeof c == "function" && !Yc(c) && c.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = c, Zv(
        e,
        t,
        c,
        i,
        o
      )) : (e = Js(
        n.type,
        null,
        i,
        t,
        t.mode,
        o
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !Uf(e, o)) {
      var m = c.memoizedProps;
      if (n = n.compare, n = n !== null ? n : Ar, n(m, i) && e.ref === t.ref)
        return aa(e, t, o);
    }
    return t.flags |= 1, e = In(c, i), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Zv(e, t, n, i, o) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (Ar(c, i) && e.ref === t.ref)
        if (it = !1, t.pendingProps = i = c, Uf(e, o))
          (e.flags & 131072) !== 0 && (it = !0);
        else
          return t.lanes = e.lanes, aa(e, t, o);
    }
    return Nf(
      e,
      t,
      n,
      i,
      o
    );
  }
  function $v(e, t, n, i) {
    var o = i.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), i.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | n : n, e !== null) {
          for (i = t.child = e.child, o = 0; i !== null; )
            o = o | i.lanes | i.childLanes, i = i.sibling;
          i = o & ~c;
        } else i = 0, t.child = null;
        return Fv(
          e,
          t,
          c,
          n,
          i
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && io(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? Ig(t, c) : af(), Jg(t);
      else
        return i = t.lanes = 536870912, Fv(
          e,
          t,
          c !== null ? c.baseLanes | n : n,
          n,
          i
        );
    } else
      c !== null ? (io(t, c.cachePool), Ig(t, c), Ua(), t.memoizedState = null) : (e !== null && io(t, null), af(), Ua());
    return ct(e, t, o, n), t.child;
  }
  function qr(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Fv(e, t, n, i, o) {
    var c = Ic();
    return c = c === null ? null : { parent: at._currentValue, pool: c }, t.memoizedState = {
      baseLanes: n,
      cachePool: c
    }, e !== null && io(t, null), af(), Jg(t), e !== null && Sl(e, t, i, !0), t.childLanes = o, null;
  }
  function To(e, t) {
    return t = Co(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Qv(e, t, n) {
    return wl(t, e.child, null, n), e = To(t, t.pendingProps), e.flags |= 2, Qt(t), t.memoizedState = null, e;
  }
  function uC(e, t, n) {
    var i = t.pendingProps, o = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Ae) {
        if (i.mode === "hidden")
          return e = To(t, i), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, qr(null, e);
        if (rf(t), (e = Ze) ? (e = E0(
          e,
          fn
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Aa !== null ? { id: Dn, overflow: Mn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = jg(e), n.return = t, t.child = n, mt = t, Ze = null)) : e = null, e === null) throw Ra(t);
        return t.lanes = 536870912, null;
      }
      return To(t, i);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var m = c.dehydrated;
      if (rf(t), o)
        if (t.flags & 256)
          t.flags &= -257, t = Qv(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(s(558));
      else if (it || Sl(e, t, n, !1), o = (n & e.childLanes) !== 0, it || o) {
        if (ja.current === null) {
          if (i = Xe, i !== null && (m = Bp(i, n), m !== 0 && m !== c.retryLane))
            throw c.retryLane = m, gl(e, m), Ht(i, e, m), Rf;
          ko();
        }
        t = Qv(
          e,
          t,
          n
        );
      } else
        e = c.treeContext, Ze = hn(m.nextSibling), mt = t, Ae = !0, wa = null, fn = !1, e !== null && Bg(t, e), t = To(t, i), t.flags |= 134221824;
      return t;
    }
    return e = In(e.child, {
      mode: i.mode,
      children: i.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function xi(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(s(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function Nf(e, t, n, i, o) {
    return xl(t), n = uf(
      e,
      t,
      n,
      i,
      void 0,
      o
    ), i = cf(), e !== null && !it ? (ff(e, t, o), aa(e, t, o)) : (Ae && i && eo(t), t.flags |= 1, ct(e, t, n, o), t.child);
  }
  function Iv(e, t, n, i, o, c) {
    return xl(t), t.updateQueue = null, n = ev(
      t,
      i,
      n,
      o
    ), Wg(e), i = cf(), e !== null && !it ? (ff(e, t, c), aa(e, t, c)) : (Ae && i && eo(t), t.flags |= 1, ct(e, t, n, c), t.child);
  }
  function Jv(e, t, n, i, o) {
    if (xl(t), t.stateNode === null) {
      var c = fi, m = n.contextType;
      typeof m == "object" && m !== null && (c = bt(m)), c = new n(i, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Af, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = i, c.state = t.memoizedState, c.refs = {}, Wc(t), m = n.contextType, c.context = typeof m == "object" && m !== null ? bt(m) : fi, c.state = t.memoizedState, m = n.getDerivedStateFromProps, typeof m == "function" && (Cf(
        t,
        n,
        m,
        i
      ), c.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (m = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), m !== c.state && Af.enqueueReplaceState(c, c.state, null), Ur(t, i, c, o), zr(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), i = !0;
    } else if (e === null) {
      c = t.stateNode;
      var E = t.memoizedProps, N = Nl(n, E);
      c.props = N;
      var H = c.context, k = n.contextType;
      m = fi, typeof k == "object" && k !== null && (m = bt(k));
      var I = n.getDerivedStateFromProps;
      k = typeof I == "function" || typeof c.getSnapshotBeforeUpdate == "function", E = t.pendingProps !== E, k || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (E || H !== m) && Hv(
        t,
        c,
        i,
        m
      ), Da = !1;
      var U = t.memoizedState;
      c.state = U, Ur(t, i, c, o), zr(), H = t.memoizedState, E || U !== H || Da ? (typeof I == "function" && (Cf(
        t,
        n,
        I,
        i
      ), H = t.memoizedState), (N = Da || Lv(
        t,
        n,
        N,
        i,
        U,
        H,
        m
      )) ? (k || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = i, t.memoizedState = H), c.props = i, c.state = H, c.context = m, i = N) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), i = !1);
    } else {
      c = t.stateNode, ef(e, t), m = t.memoizedProps, k = Nl(n, m), c.props = k, I = t.pendingProps, U = c.context, H = n.contextType, N = fi, typeof H == "object" && H !== null && (N = bt(H)), E = n.getDerivedStateFromProps, (H = typeof E == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (m !== I || U !== N) && Hv(
        t,
        c,
        i,
        N
      ), Da = !1, U = t.memoizedState, c.state = U, Ur(t, i, c, o), zr();
      var Y = t.memoizedState;
      m !== I || U !== Y || Da || e !== null && e.dependencies !== null && ao(e.dependencies) ? (typeof E == "function" && (Cf(
        t,
        n,
        E,
        i
      ), Y = t.memoizedState), (k = Da || Lv(
        t,
        n,
        k,
        i,
        U,
        Y,
        N
      ) || e !== null && e.dependencies !== null && ao(e.dependencies)) ? (H || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(i, Y, N), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        i,
        Y,
        N
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && U === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && U === e.memoizedState || (t.flags |= 1024), t.memoizedProps = i, t.memoizedState = Y), c.props = i, c.state = Y, c.context = N, i = k) : (typeof c.componentDidUpdate != "function" || m === e.memoizedProps && U === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || m === e.memoizedProps && U === e.memoizedState || (t.flags |= 1024), i = !1);
    }
    return c = i, xi(e, t), i = (t.flags & 128) !== 0, c || i ? (c = t.stateNode, n = i && typeof n.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && i ? (t.child = wl(
      t,
      e.child,
      null,
      o
    ), t.child = wl(
      t,
      null,
      n,
      o
    )) : ct(e, t, n, o), t.memoizedState = c.state, e = t.child) : e = aa(
      e,
      t,
      o
    ), e;
  }
  function Wv(e, t, n, i) {
    return yl(), t.flags |= 256, ct(e, t, n, i), t.child;
  }
  var Of = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Df(e) {
    return { baseLanes: e, cachePool: Pg() };
  }
  function Mf(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Wt), e;
  }
  function ey(e, t, n) {
    var i = t.pendingProps, o = !1, c = (t.flags & 128) !== 0, m;
    if ((m = c) || (m = e !== null && e.memoizedState === null ? !1 : (xt.current & 2) !== 0), m && (o = !0, t.flags &= -129), m = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Ae) {
        if (o ? za(t) : Ua(), (e = Ze) ? (e = E0(
          e,
          fn
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Aa !== null ? { id: Dn, overflow: Mn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = jg(e), n.return = t, t.child = n, mt = t, Ze = null)) : e = null, e === null) throw Ra(t);
        return Dd(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = i.children, i = i.fallback, o ? (Ua(), o = t.mode, c = Co(
        { mode: "hidden", children: c },
        o
      ), i = vl(
        i,
        o,
        n,
        null
      ), c.return = t, i.return = t, c.sibling = i, t.child = c, i = t.child, i.memoizedState = Df(n), i.childLanes = Mf(
        e,
        m,
        n
      ), t.memoizedState = Of, qr(null, i)) : (za(t), _f(t, c));
    }
    var E = e.memoizedState;
    if (E !== null) {
      var N = E.dehydrated;
      if (N !== null)
        return cC(
          e,
          t,
          c,
          m,
          i,
          N,
          E,
          n
        );
    }
    return o ? (Ua(), o = i.fallback, c = t.mode, E = e.child, N = E.sibling, i = In(E, {
      mode: "hidden",
      children: i.children
    }), i.subtreeFlags = E.subtreeFlags & 1206910976, N !== null ? o = In(N, o) : (o = vl(
      o,
      c,
      n,
      null
    ), o.flags |= 2), o.return = t, i.return = t, i.sibling = o, t.child = i, qr(null, i), i = t.child, o = e.child.memoizedState, o === null ? o = Df(n) : (c = o.cachePool, c !== null ? (E = at._currentValue, c = c.parent !== E ? { parent: E, pool: E } : c) : c = Pg(), o = {
      baseLanes: o.baseLanes | n,
      cachePool: c
    }), i.memoizedState = o, i.childLanes = Mf(
      e,
      m,
      n
    ), t.memoizedState = Of, qr(e.child, i)) : (za(t), n = e.child, e = n.sibling, n = In(n, {
      mode: "visible",
      children: i.children
    }), n.return = t, n.sibling = null, e !== null && (m = t.deletions, m === null ? (t.deletions = [e], t.flags |= 16) : m.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function _f(e, t) {
    return t = Co(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Co(e, t) {
    return e = zt(22, e, null, t), e.lanes = 0, e;
  }
  function Ao(e, t, n) {
    return wl(t, e.child, null, n), e = _f(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function cC(e, t, n, i, o, c, m, E) {
    if (n)
      return t.flags & 256 ? (za(t), t.flags &= -257, Ao(
        e,
        t,
        E
      )) : t.memoizedState !== null ? (Ua(), t.child = e.child, t.flags |= 128, null) : (Ua(), c = o.fallback, m = t.mode, o = Co(
        { mode: "visible", children: o.children },
        m
      ), c = vl(
        c,
        m,
        E,
        null
      ), c.flags |= 2, o.return = t, c.return = t, o.sibling = c, t.child = o, wl(t, e.child, null, E), o = t.child, o.memoizedState = Df(E), o.childLanes = Mf(
        e,
        i,
        E
      ), t.memoizedState = Of, qr(null, o));
    if (za(t), Dd(c)) {
      if (i = c.nextSibling && c.nextSibling.dataset, i) var N = i.dgst;
      return i = N, i !== "" && (o = Error(s(419)), o.stack = "", o.digest = i, Nr({ value: o, source: null, stack: null })), Ao(
        e,
        t,
        E
      );
    }
    if (it || Sl(e, t, E, !1), i = (E & e.childLanes) !== 0, it || i) {
      if (ja.current !== null)
        return Ao(
          e,
          t,
          E
        );
      if (i = Xe, i !== null && (o = Bp(
        i,
        E
      ), o !== 0 && o !== m.retryLane))
        throw m.retryLane = o, gl(e, o), Ht(i, e, o), Rf;
      return Od(c) || ko(), Ao(
        e,
        t,
        E
      );
    }
    return Od(c) ? (t.flags |= 192, t.child = e.child, null) : (e = m.treeContext, Ze = hn(c.nextSibling), mt = t, Ae = !0, wa = null, fn = !1, e !== null && Bg(t, e), t = _f(
      t,
      o.children
    ), t.flags |= 134221824, t);
  }
  function ty(e, t, n) {
    e.lanes |= t;
    var i = e.alternate;
    i !== null && (i.lanes |= t), no(e.return, t, n);
  }
  function ny(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && fo(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function wo(e, t, n, i, o, c) {
    var m = e.memoizedState;
    m === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: i,
      tail: n,
      tailMode: o,
      treeForkCount: c
    } : (m.isBackwards = t, m.rendering = null, m.renderingStartTime = 0, m.last = i, m.tail = n, m.tailMode = o, m.treeForkCount = c);
  }
  function jf(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function zf(e, t, n) {
    var i = t.pendingProps, o = i.revealOrder, c = i.tail;
    i = i.children;
    var m = xt.current;
    if (t.flags & 128)
      return Br(t, m), null;
    var E = (m & 2) !== 0;
    if (E ? (m = m & 1 | 2, t.flags |= 128) : m &= 1, Br(t, m), o === "backwards" && e !== null ? (jf(e), ct(e, t, i, n), jf(e)) : ct(e, t, i, n), i = Ae ? Rr : 0, !E && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && ty(e, n, t);
        else if (e.tag === 19)
          ty(e, n, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (o) {
      case "backwards":
        n = ny(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null, jf(t)), wo(
          t,
          !0,
          o,
          null,
          c,
          i
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, o = t.child, t.child = null; o !== null; ) {
          if (e = o.alternate, e !== null && fo(e) === null) {
            t.child = o;
            break;
          }
          e = o.sibling, o.sibling = n, n = o, o = e;
        }
        wo(
          t,
          !0,
          n,
          null,
          c,
          i
        );
        break;
      case "together":
        wo(
          t,
          !1,
          null,
          null,
          void 0,
          i
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        n = ny(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null), wo(
          t,
          !1,
          o,
          n,
          c,
          i
        );
    }
    return t.child;
  }
  function ay(e, t, n) {
    var i = t.pendingProps;
    return Na(t, t.type, i.value), ct(e, t, i.children, n), t.child;
  }
  function aa(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), Va |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Sl(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(s(153));
    if (t.child !== null) {
      for (e = t.child, n = In(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = In(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function Uf(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && ao(e)));
  }
  function fC(e, t, n) {
    switch (t.tag) {
      case 3:
        Nn(t, t.stateNode.containerInfo), Na(t, at, e.memoizedState.cache), yl();
        break;
      case 27:
      case 5:
        sc(t);
        break;
      case 4:
        Nn(t, t.stateNode.containerInfo);
        break;
      case 10:
        Na(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, rf(t), null;
        break;
      case 13:
        var i = t.memoizedState;
        if (i !== null) {
          if (i.dehydrated !== null)
            return za(t), t.flags |= 128, null;
          i = Sl(
            e,
            t,
            n,
            !1
          );
          var o = t.child.childLanes;
          return i || (n & o) !== 0 ? ey(e, t, n) : (za(t), e = aa(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        za(t);
        break;
      case 19:
        if (t.flags & 128)
          return zf(
            e,
            t,
            n
          );
        if (o = (e.flags & 128) !== 0, i = (n & t.childLanes) !== 0, i || (Sl(
          e,
          t,
          n,
          !1
        ), i = (n & t.childLanes) !== 0), o) {
          if (i)
            return zf(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (o = t.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), Br(t, xt.current), i) break;
        return null;
      case 22:
        return t.lanes = 0, $v(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        Na(t, at, e.memoizedState.cache);
    }
    return aa(e, t, n);
  }
  function ly(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        it = !0;
      else {
        if (!Uf(e, n) && (t.flags & 128) === 0)
          return it = !1, fC(
            e,
            t,
            n
          );
        it = (e.flags & 131072) !== 0;
      }
    else
      it = !1, Ae && (t.flags & 1048576) !== 0 && Ug(t, Rr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var i = t.pendingProps;
          if (e = Cl(t.elementType), t.type = e, typeof e == "function")
            Yc(e) ? (i = Nl(e, i), t.tag = 1, t = Jv(
              null,
              t,
              e,
              i,
              n
            )) : (t.tag = 0, t = Nf(
              null,
              t,
              e,
              i,
              n
            ));
          else {
            if (e != null) {
              var o = e.$$typeof;
              if (o === B) {
                t.tag = 11, t = Xv(
                  null,
                  t,
                  e,
                  i,
                  n
                );
                break e;
              } else if (o === $) {
                t.tag = 14, t = Kv(
                  null,
                  t,
                  e,
                  i,
                  n
                );
                break e;
              } else if (o === ae) {
                t.tag = 10, t.type = e, t = ay(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = he(e) || e, Error(s(306, t, ""));
          }
        }
        return t;
      case 0:
        return Nf(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return i = t.type, o = Nl(
          i,
          t.pendingProps
        ), Jv(
          e,
          t,
          i,
          o,
          n
        );
      case 3:
        e: {
          if (Nn(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(s(387));
          i = t.pendingProps;
          var c = t.memoizedState;
          o = c.element, ef(e, t), Ur(t, i, null, n);
          var m = t.memoizedState;
          if (i = m.cache, Na(t, at, i), i !== c.cache && $c(
            t,
            [at],
            n,
            !0
          ), zr(), i = m.element, c.isDehydrated)
            if (c = {
              element: i,
              isDehydrated: !1,
              cache: m.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = Wv(
                e,
                t,
                i,
                n
              );
              break e;
            } else if (i !== o) {
              o = on(
                Error(s(424)),
                t
              ), Nr(o), t = Wv(
                e,
                t,
                i,
                n
              );
              break e;
            } else {
              switch (e = t.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (Ze = hn(e.firstChild), mt = t, Ae = !0, wa = null, fn = !0, n = $g(
                t,
                null,
                i,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (yl(), i === o) {
              t = aa(
                e,
                t,
                n
              );
              break e;
            }
            ct(e, t, i, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return xi(e, t), e === null ? (n = O0(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : Ae || (t.stateNode = o0(
          t.type,
          t.pendingProps,
          Rn.current,
          t
        )) : t.memoizedState = O0(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return sc(t), e === null && Ae && (i = t.stateNode = A0(
          t.type,
          t.pendingProps,
          Rn.current
        ), mt = t, fn = !0, o = Ze, ka(t.type) ? (Md = o, Ze = hn(i.firstChild)) : Ze = o), ct(
          e,
          t,
          t.pendingProps.children,
          n
        ), xi(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Ae && ((o = i = Ze) && (i = iA(
          i,
          t.type,
          t.pendingProps,
          fn
        ), i !== null ? (t.stateNode = i, mt = t, Ze = hn(i.firstChild), fn = !1, o = !0) : o = !1), o || Ra(t)), sc(t), o = t.type, c = t.pendingProps, m = e !== null ? e.memoizedProps : null, i = c.children, Ed(o, c) ? i = null : m !== null && Ed(o, m) && (t.flags |= 32), t.memoizedState !== null && (o = uf(
          e,
          t,
          eC,
          null,
          null,
          n
        ), Vi._currentValue = o), xi(e, t), ct(e, t, i, n), t.child;
      case 6:
        return e === null && Ae && ((e = n = Ze) && (n = rA(
          n,
          t.pendingProps,
          fn
        ), n !== null ? (t.stateNode = n, mt = t, Ze = null, e = !0) : e = !1), e || Ra(t)), null;
      case 13:
        return ey(e, t, n);
      case 4:
        return Nn(
          t,
          t.stateNode.containerInfo
        ), i = t.pendingProps, e === null ? t.child = wl(
          t,
          null,
          i,
          n
        ) : ct(e, t, i, n), t.child;
      case 11:
        return Xv(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return i = t.pendingProps, xi(e, t), ct(e, t, i, n), t.child;
      case 8:
        return ct(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return ct(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return ay(e, t, n);
      case 9:
        return o = t.type._context, i = t.pendingProps.children, xl(t), o = bt(o), i = i(o), t.flags |= 1, ct(e, t, i, n), t.child;
      case 14:
        return Kv(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return Zv(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return zf(e, t, n);
      case 31:
        return uC(e, t, n);
      case 22:
        return $v(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return xl(t), i = bt(at), e === null ? (o = Ic(), o === null && (o = Xe, c = Fc(), o.pooledCache = c, c.refCount++, c !== null && (o.pooledCacheLanes |= n), o = c), t.memoizedState = { parent: i, cache: o }, Wc(t), Na(t, at, o)) : ((e.lanes & n) !== 0 && (ef(e, t), Ur(t, null, null, n), zr()), o = e.memoizedState, c = t.memoizedState, o.parent !== i ? (o = { parent: i, cache: i }, t.memoizedState = o, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = o), Na(t, at, i)) : (i = c.cache, Na(t, at, i), i !== o.cache && $c(
          t,
          [at],
          n,
          !0
        ))), ct(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), i = t.pendingProps, i.name != null && i.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Ae && eo(t), e !== null && e.memoizedProps.name !== i.name ? t.flags |= 4194816 : xi(e, t), ct(e, t, i.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(s(156, t.tag));
  }
  function la(e) {
    e.flags |= 4;
  }
  function Bf(e, t, n, i, o) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = n === null ? j0(t, i) : j0(t, i) && (i.src !== n.src || i.srcSet !== n.srcSet)), c) {
      if (e.flags |= 16777216, (o & 335544128) === o)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Vy()) e.flags |= 8192;
        else
          throw Al = so, Jc;
    } else e.flags &= -16777217;
  }
  function iy(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !z0(t))
      if (Vy()) e.flags |= 8192;
      else
        throw Al = so, Jc;
  }
  function Ro(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? jp() : 536870912, e.lanes |= t, wi |= t);
  }
  function Yr(e, t) {
    if (!Ae)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, i = null; n !== null; )
            n.alternate !== null && (i = n), n = n.sibling;
          i === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : i.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function $e(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, i = 0;
    if (t)
      for (var o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, i |= o.subtreeFlags & 1206910976, i |= o.flags & 1206910976, o.return = e, o = o.sibling;
    else
      for (o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, i |= o.subtreeFlags, i |= o.flags, o.return = e, o = o.sibling;
    return e.subtreeFlags |= i, e.childLanes = n, t;
  }
  function dC(e, t, n) {
    var i = t.pendingProps;
    switch (Gc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return $e(t), null;
      case 1:
        return $e(t), null;
      case 3:
        return n = t.stateNode, i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), ea(at), Jl(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (mi(t) ? la(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Kc())), $e(t), null;
      case 26:
        var o = t.type, c = t.memoizedState;
        return e === null ? (la(t), c !== null ? ($e(t), iy(t, c)) : ($e(t), Bf(
          t,
          o,
          null,
          i,
          n
        ))) : c ? c !== e.memoizedState ? (la(t), $e(t), iy(t, c)) : ($e(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== i && la(t), $e(t), Bf(
          t,
          o,
          e,
          i,
          n
        )), null;
      case 27:
        if (Ms(t), n = Rn.current, o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== i && la(t);
        else {
          if (!i) {
            if (t.stateNode === null)
              throw Error(s(166));
            return $e(t), t.subtreeFlags &= -33554433, null;
          }
          e = Gt.current, mi(t) ? Lg(t) : (e = A0(o, i, n), t.stateNode = e, la(t));
        }
        return $e(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (Ms(t), o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== i && la(t);
        else {
          if (!i) {
            if (t.stateNode === null)
              throw Error(s(166));
            return $e(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = Gt.current, mi(t))
            Lg(t);
          else {
            var m = Jr(
              Rn.current
            );
            switch (c) {
              case 1:
                c = m.createElementNS(
                  "http://www.w3.org/2000/svg",
                  o
                );
                break;
              case 2:
                c = m.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  o
                );
                break;
              default:
                switch (o) {
                  case "svg":
                    c = m.createElementNS(
                      "http://www.w3.org/2000/svg",
                      o
                    );
                    break;
                  case "math":
                    c = m.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      o
                    );
                    break;
                  case "script":
                    c = m.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof i.is == "string" ? m.createElement("select", {
                      is: i.is
                    }) : m.createElement("select"), i.multiple ? c.multiple = !0 : i.size && (c.size = i.size);
                    break;
                  default:
                    c = typeof i.is == "string" ? m.createElement(o, { is: i.is }) : m.createElement(o);
                }
            }
            c[yt] = t, c[jt] = i;
            e: for (m = t.child; m !== null; ) {
              if (m.tag === 5 || m.tag === 6)
                c.appendChild(m.stateNode);
              else if (m.tag !== 4 && m.tag !== 27 && m.child !== null) {
                m.child.return = m, m = m.child;
                continue;
              }
              if (m === t) break e;
              for (; m.sibling === null; ) {
                if (m.return === null || m.return === t)
                  break e;
                m = m.return;
              }
              m.sibling.return = m.return, m = m.sibling;
            }
            t.stateNode = c;
            e: switch (Tt(c, o, i), o) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                i = !!i.autoFocus;
                break e;
              case "img":
                i = !0;
                break e;
              default:
                i = !1;
            }
            i && la(t);
          }
        }
        return $e(t), t.subtreeFlags &= -33554433, Bf(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== i && la(t);
        else {
          if (typeof i != "string" && t.stateNode === null)
            throw Error(s(166));
          if (e = Rn.current, mi(t)) {
            if (e = t.stateNode, n = t.memoizedProps, i = null, o = mt, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  i = o.memoizedProps;
              }
            e[yt] = t, e = !!(e.nodeValue === n || i !== null && i.suppressHydrationWarning === !0 || l0(e.nodeValue, n)), e || Ra(t, !0);
          } else
            e = Jr(e).createTextNode(
              i
            ), e[yt] = t, t.stateNode = e;
        }
        return $e(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (i = mi(t), n !== null) {
            if (e === null) {
              if (!i) throw Error(s(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(557));
              e[yt] = t;
            } else
              yl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            $e(t), e = !1;
          } else
            n = Kc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (Qt(t), t) : (Qt(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(s(558));
        }
        return $e(t), null;
      case 13:
        if (i = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (o = mi(t), i !== null && i.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(s(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(s(317));
              o[yt] = t;
            } else
              yl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            $e(t), o = !1;
          } else
            o = Kc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return t.flags & 256 ? (Qt(t), t) : (Qt(t), null);
        }
        return Qt(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = i !== null, e = e !== null && e.memoizedState !== null, n && (i = t.child, o = null, i.alternate !== null && i.alternate.memoizedState !== null && i.alternate.memoizedState.cachePool !== null && (o = i.alternate.memoizedState.cachePool.pool), c = null, i.memoizedState !== null && i.memoizedState.cachePool !== null && (c = i.memoizedState.cachePool.pool), c !== o && (i.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Ro(t, t.updateQueue), $e(t), null);
      case 4:
        return Jl(), e === null && vd(t.stateNode.containerInfo), t.flags |= 67108864, $e(t), null;
      case 10:
        return ea(t.type), $e(t), null;
      case 19:
        if (sf(t), i = t.memoizedState, i === null) return $e(t), null;
        if (o = (t.flags & 128) !== 0, c = i.rendering, c === null)
          if (o) Yr(i, !1);
          else {
            if (Je !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = fo(e), c !== null) {
                  for (t.flags |= 128, Yr(i, !1), e = c.updateQueue, t.updateQueue = e, Ro(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    _g(n, e), n = n.sibling;
                  return Br(
                    t,
                    xt.current & 1 | 2
                  ), Ae && Jn(t, i.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            i.tail !== null && Xt() > Vo && (t.flags |= 128, o = !0, Yr(i, !1), t.lanes = 4194304);
          }
        else {
          if (!o)
            if (e = fo(c), e !== null) {
              if (t.flags |= 128, o = !0, e = e.updateQueue, t.updateQueue = e, Ro(t, e), Yr(i, !0), i.tail === null && i.tailMode !== "collapsed" && i.tailMode !== "visible" && !c.alternate && !Ae)
                return $e(t), null;
            } else
              2 * Xt() - i.renderingStartTime > Vo && n !== 536870912 && (t.flags |= 128, o = !0, Yr(i, !1), t.lanes = 4194304);
          i.isBackwards ? (c.sibling = t.child, t.child = c) : (e = i.last, e !== null ? e.sibling = c : t.child = c, i.last = c);
        }
        if (i.tail !== null) {
          e = i.tail;
          e: {
            for (n = e; n !== null; ) {
              if (n.alternate !== null) {
                n = !1;
                break e;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return i.rendering = e, i.tail = e.sibling, i.renderingStartTime = Xt(), e.sibling = null, c = xt.current, c = o ? c & 1 | 2 : c & 1, i.tailMode === "visible" || i.tailMode === "collapsed" || !n || Ae ? Br(t, c) : (n = c, De(St, t), De(xt, n), At === null && (At = t)), Ae && Jn(t, i.treeForkCount), e;
        }
        return $e(t), null;
      case 22:
      case 23:
        return Qt(t), lf(), i = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== i && (t.flags |= 8192) : i && (t.flags |= 8192), i ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && ($e(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : $e(t), n = t.updateQueue, n !== null && Ro(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), i = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (i = t.memoizedState.cachePool.pool), i !== n && (t.flags |= 2048), e !== null && nt(Tl), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), ea(at), $e(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, $e(t), null;
    }
    throw Error(s(156, t.tag));
  }
  function hC(e, t) {
    switch (Gc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return ea(at), Jl(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return Ms(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Qt(t), t.alternate === null)
            throw Error(s(340));
          yl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Qt(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(s(340));
          yl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return sf(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Jl(), null;
      case 10:
        return ea(t.type), null;
      case 22:
      case 23:
        return Qt(t), lf(), e !== null && nt(Tl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return ea(at), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function ry(e, t) {
    switch (Gc(t), t.tag) {
      case 3:
        ea(at), Jl();
        break;
      case 26:
      case 27:
      case 5:
        Ms(t);
        break;
      case 4:
        Jl();
        break;
      case 31:
        t.memoizedState !== null && Qt(t);
        break;
      case 13:
        Qt(t);
        break;
      case 19:
        sf(t);
        break;
      case 10:
        ea(t.type);
        break;
      case 22:
      case 23:
        Qt(t), lf(), e !== null && nt(Tl);
        break;
      case 24:
        ea(at);
    }
  }
  function Pr(e, t) {
    try {
      var n = t.updateQueue, i = n !== null ? n.lastEffect : null;
      if (i !== null) {
        var o = i.next;
        n = o;
        do {
          if ((n.tag & e) === e) {
            i = void 0;
            var c = n.create, m = n.inst;
            i = c(), m.destroy = i;
          }
          n = n.next;
        } while (n !== o);
      }
    } catch (E) {
      qe(t, t.return, E);
    }
  }
  function Ba(e, t, n) {
    try {
      var i = t.updateQueue, o = i !== null ? i.lastEffect : null;
      if (o !== null) {
        var c = o.next;
        i = c;
        do {
          if ((i.tag & e) === e) {
            var m = i.inst, E = m.destroy;
            if (E !== void 0) {
              m.destroy = void 0, o = t;
              var N = n, H = E;
              try {
                H();
              } catch (k) {
                qe(
                  o,
                  N,
                  k
                );
              }
            }
          }
          i = i.next;
        } while (i !== c);
      }
    } catch (k) {
      qe(t, t.return, k);
    }
  }
  function sy(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        Qg(t, n);
      } catch (i) {
        qe(e, e.return, i);
      }
    }
  }
  function oy(e, t, n) {
    n.props = Nl(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (i) {
      qe(e, t, i);
    }
  }
  function _n(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var i = e.stateNode;
            break;
          case 30:
            var o = e.stateNode, c = Fn(e.memoizedProps, o);
            (o.ref === null || o.ref.name !== c) && (o.ref = p0(c)), i = o.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var m = new tn(e);
              p(
                e.child,
                !1,
                aA,
                m,
                void 0,
                void 0
              ), e.stateNode = m;
            }
            i = e.stateNode;
            break;
          default:
            i = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(i) : n.current = i;
      }
    } catch (E) {
      qe(e, t, E);
    }
  }
  function Et(e, t) {
    var n = e.ref, i = e.refCleanup;
    if (n !== null)
      if (typeof i == "function")
        try {
          i();
        } catch (o) {
          qe(e, t, o);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (o) {
          qe(e, t, o);
        }
      else n.current = null;
  }
  function No(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        x0(
          e.stateNode,
          t[n]
        );
  }
  function uy(e) {
    for (var t = e.return; t !== null && (Hf(t) && x0(e.stateNode, t.stateNode), !Lf(t)); )
      t = t.return;
  }
  function kr(e) {
    for (var t = e.return; t !== null && (Hf(t) && lA(e.stateNode, t.stateNode), !Lf(t)); )
      t = t.return;
  }
  function Lf(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Hf(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Vf(e) {
    var t = e.type, n = e.memoizedProps, i = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && i.focus();
          break e;
        case "img":
          n.src ? i.src = n.src : n.srcSet && (i.srcset = n.srcSet);
      }
    } catch (o) {
      qe(e, e.return, o);
    }
  }
  function qf(e, t, n) {
    try {
      var i = e.stateNode;
      VC(i, e.type, n, t), i[jt] = t;
    } catch (o) {
      qe(e, e.return, o);
    }
  }
  function cy(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && ka(e.type) || e.tag === 4;
  }
  function Yf(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || cy(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && ka(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Pf(e, t, n, i) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(o, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(o), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = On)), No(e, i), ze = !0;
    else if (o !== 4 && (o === 27 && (No(e, i), i = null, ka(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (Pf(
        e,
        t,
        n,
        i
      ), e = e.sibling; e !== null; )
        Pf(
          e,
          t,
          n,
          i
        ), e = e.sibling;
  }
  function Oo(e, t, n, i) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? n.insertBefore(o, t) : n.appendChild(o), No(e, i), ze = !0;
    else if (o !== 4 && (o === 27 && (No(e, i), i = null, ka(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (Oo(
        e,
        t,
        n,
        i
      ), e = e.sibling; e !== null; )
        Oo(
          e,
          t,
          n,
          i
        ), e = e.sibling;
  }
  function fy(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var i = e.type, o = t.attributes; o.length; )
        t.removeAttributeNode(o[0]);
      Tt(t, i, n), t[yt] = e, t[jt] = n;
    } catch (c) {
      qe(e, e.return, c);
    }
  }
  var Do = !1, It = null;
  function dy(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Do = !0);
  }
  var jn = null;
  function hy() {
    var e = jn;
    return jn = null, e;
  }
  var Ut = 0;
  function Ei(e, t, n, i, o) {
    return Ut = 0, my(
      e.child,
      t,
      n,
      i,
      o
    );
  }
  function my(e, t, n, i, o) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var m = e.stateNode;
        if (i !== null) {
          var E = Ad(m);
          i.push(E), E.view && (c = !0);
        } else
          c || Ad(m).view && (c = !0);
        Do = !0, h0(
          m,
          Ut === 0 ? t : t + "_" + Ut,
          n
        ), Ut++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && o || my(
        e.child,
        t,
        n,
        i,
        o
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function zn(e, t) {
    for (; e !== null; )
      e.tag === 5 ? m0(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || zn(
        e.child,
        t
      )), e = e.sibling;
  }
  function Mo(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Mo(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(s(544));
          var n = t.name;
          t = Qn(t.default, t.share), t !== "none" && (Ei(
            e,
            n,
            t,
            null,
            !1
          ) || zn(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function kf(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, i = e.memoizedProps, o = Fn(i, n), c = Qn(
        i.default,
        n.paired ? i.share : i.enter
      );
      c !== "none" ? Ei(e, o, c, null, !1) ? (Mo(e), n.paired || t || Di(e, i.onEnter)) : zn(e.child, !1) : Mo(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        kf(e, t), e = e.sibling;
    else Mo(e);
  }
  function Gf(e) {
    if (It !== null && It.size !== 0) {
      var t = It;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, i = n.name;
              if (i != null && i !== "auto") {
                var o = t.get(i);
                if (o !== void 0) {
                  var c = Qn(
                    n.default,
                    n.share
                  );
                  if (c !== "none" && (Ei(
                    e,
                    i,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, o.paired = c, c.paired = o, Di(e, n.onShare)) : zn(e.child, !1)), t.delete(i), t.size === 0) break;
                }
              }
            }
            Gf(e);
          }
          e = e.sibling;
        }
    }
  }
  function Xf(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = Fn(t, e.stateNode), i = It !== null ? It.get(n) : void 0, o = Qn(
        t.default,
        i !== void 0 ? t.share : t.exit
      );
      o !== "none" && (Ei(e, n, o, null, !1) ? i !== void 0 ? (o = e.stateNode, i.paired = o, o.paired = i, It.delete(n), Di(e, t.onShare)) : Di(e, t.onExit) : zn(e.child, !1)), It !== null && Gf(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Xf(e), e = e.sibling;
    else
      It !== null && Gf(e);
  }
  function py(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = Fn(t, e.stateNode);
        t = Qn(t.default, t.update), e.flags &= -5, t !== "none" && Ei(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && py(e);
      e = e.sibling;
    }
  }
  function Kf(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, zn(e.child, !1));
          }
          Kf(e);
        }
        e = e.sibling;
      }
  }
  function _o(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, zn(e.child, !1), Kf(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        _o(e), e = e.sibling;
    else Kf(e);
  }
  function gy(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? zn(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && gy(e), e = e.sibling;
  }
  function Zf(e, t, n, i, o, c, m) {
    for (var E = !1; t !== null; ) {
      if (t.tag === 5) {
        var N = t.stateNode;
        if (c !== null && Ut < c.length) {
          var H = c[Ut], k = Ad(N);
          (H.view || k.view) && (E = !0);
          var I;
          if (I = (e.flags & 4) === 0)
            if (k.clip) I = !0;
            else {
              I = H.rect;
              var U = k.rect;
              I = I.y !== U.y || I.x !== U.x || I.height !== U.height || I.width !== U.width;
            }
          I && (e.flags |= 4), k.abs ? k = !H.abs : (H = H.rect, k = k.rect, k = H.height !== k.height || H.width !== k.width), k && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && h0(
          N,
          Ut === 0 ? n : n + "_" + Ut,
          o
        ), E && (e.flags & 4) !== 0 || (jn === null && (jn = []), jn.push(
          N,
          Ut === 0 ? i : i + "_" + Ut,
          t.memoizedProps
        )), Ut++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && m ? e.flags |= t.flags & 32 : Zf(
        e,
        t.child,
        n,
        i,
        o,
        c,
        m
      ) && (E = !0));
      t = t.sibling;
    }
    return E;
  }
  function vy(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, i = e.stateNode, o = Fn(n, i), c = Qn(n.default, n.update), m;
        m = e.memoizedState, e.memoizedState = null, i = e;
        var E = e.child;
        Ut = 0, o = Zf(
          i,
          E,
          o,
          o,
          c,
          m,
          !1
        ), (e.flags & 4) !== 0 && o && Di(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && vy(e);
      e = e.sibling;
    }
  }
  var pt = !1, Be = !1, Un = !1, $f = !1, yy = typeof WeakSet == "function" ? WeakSet : Set, gt = null, Bn = !1, Gr = !1, jo = !1, Ff = !1;
  function mC(e, t, n) {
    if (e = e.containerInfo, Sd = qi, e = Eg(e), zc(e)) {
      if ("selectionStart" in e)
        var i = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          i = (i = e.ownerDocument) && i.defaultView || window;
          var o = i.getSelection && i.getSelection();
          if (o && o.rangeCount !== 0) {
            i = o.anchorNode;
            var c = o.anchorOffset, m = o.focusNode;
            o = o.focusOffset;
            try {
              i.nodeType, m.nodeType;
            } catch {
              i = null;
              break e;
            }
            var E = 0, N = -1, H = -1, k = 0, I = 0, U = e, Y = null;
            t: for (; ; ) {
              for (var ie; U !== i || c !== 0 && U.nodeType !== 3 || (N = E + c), U !== m || o !== 0 && U.nodeType !== 3 || (H = E + o), U.nodeType === 3 && (E += U.nodeValue.length), (ie = U.firstChild) !== null; )
                Y = U, U = ie;
              for (; ; ) {
                if (U === e) break t;
                if (Y === i && ++k === c && (N = E), Y === m && ++I === o && (H = E), (ie = U.nextSibling) !== null) break;
                U = Y, Y = U.parentNode;
              }
              U = ie;
            }
            i = N === -1 || H === -1 ? null : { start: N, end: H };
          } else i = null;
        }
      i = i || { start: 0, end: 0 };
    } else i = null;
    for (xd = { focusedElem: e, selectionRange: i }, qi = !1, n = (n & 335544064) === n, gt = t, t = n ? 9270 : 1024; gt !== null; ) {
      if (e = gt, n && (i = e.deletions, i !== null))
        for (c = 0; c < i.length; c++)
          n && Xf(i[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && dy(e), zo(n);
      else {
        if (e.tag === 22) {
          if (i = e.alternate, e.memoizedState !== null) {
            i !== null && i.memoizedState === null && n && Xf(i), zo(n);
            continue;
          } else if (i !== null && i.memoizedState !== null) {
            n && dy(e), zo(n);
            continue;
          }
        }
        i = e.child, (e.subtreeFlags & t) !== 0 && i !== null ? (i.return = e, gt = i) : (n && py(e), zo(n));
      }
    }
    It = null;
  }
  function zo(e) {
    for (; gt !== null; ) {
      var t = gt, n = e, i = t.alternate, o = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && i !== null) {
            n = void 0, o = i.memoizedProps, i = i.memoizedState;
            var c = t.stateNode;
            try {
              var m = Nl(
                t.type,
                o
              );
              n = c.getSnapshotBeforeUpdate(
                m,
                i
              ), c.__reactInternalSnapshotBeforeUpdate = n;
            } catch (E) {
              qe(t, t.return, E);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (i = t.stateNode.containerInfo, n = i.nodeType, n === 9)
              Nd(i);
            else if (n === 1)
              switch (i.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Nd(i);
                  break;
                default:
                  i.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          n && i !== null && (n = Fn(
            i.memoizedProps,
            i.stateNode
          ), o = t.memoizedProps, o = Qn(o.default, o.update), o !== "none" && Ei(
            i,
            n,
            o,
            i.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(s(163));
      }
      if (i = t.sibling, i !== null) {
        i.return = t.return, gt = i;
        break;
      }
      gt = t.return;
    }
  }
  function by(e, t, n) {
    var i = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        Ln(e, n), i & 4 && Pr(5, n);
        break;
      case 1:
        if (Ln(e, n), i & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (m) {
              qe(n, n.return, m);
            }
          else {
            var o = Nl(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                o,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (m) {
              qe(
                n,
                n.return,
                m
              );
            }
          }
        i & 64 && sy(n), i & 512 && _n(n, n.return);
        break;
      case 3:
        if (Ln(e, n), i & 64 && (e = n.updateQueue, e !== null)) {
          if (t = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                t = n.child.stateNode;
                break;
              case 1:
                t = n.child.stateNode;
            }
          try {
            Qg(e, t);
          } catch (m) {
            qe(n, n.return, m);
          }
        }
        break;
      case 27:
        t === null && i & 4 && fy(n);
      case 26:
      case 5:
        Ln(e, n), t === null && i & 4 && Vf(n), i & 512 && _n(n, n.return);
        break;
      case 12:
        Ln(e, n);
        break;
      case 31:
        Ln(e, n), i & 4 && Ty(e, n);
        break;
      case 13:
        Ln(e, n), i & 4 && Cy(e, n), i & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = wC.bind(
          null,
          n
        ), sA(e, n))));
        break;
      case 22:
        if (i = n.memoizedState !== null || pt, !i) {
          var c = t !== null && t.memoizedState !== null || Be;
          t = pt, o = Be, pt = i, (Be = c) && !o ? (i = 2, (n.subtreeFlags & 8772) !== 0 && (i |= 1), En(
            e,
            n,
            i
          )) : Ln(e, n), pt = t, Be = o;
        }
        break;
      case 30:
        Ln(e, n), i & 512 && _n(n, n.return);
        break;
      case 7:
        i & 512 && _n(n, n.return);
      default:
        Ln(e, n);
    }
  }
  function Qf(e, t) {
    for (e = e.child; e !== null; )
      Sy(e, t), e = e.sibling;
  }
  function Sy(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var i = n.style;
            typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none";
          } else {
            var o = e.stateNode, c = e.memoizedProps.style, m = c != null && c.hasOwnProperty("display") ? c.display : null;
            o.style.display = m == null || typeof m == "boolean" ? "" : ("" + m).trim();
          }
        } catch (N) {
          qe(e, e.return, N);
        }
        If(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, ze = !0;
        } catch (N) {
          qe(e, e.return, N);
        }
        break;
      case 18:
        try {
          var E = e.stateNode;
          t ? d0(E, !0) : d0(e.stateNode, !1);
        } catch (N) {
          qe(e, e.return, N);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Qf(e, t);
        break;
      default:
        Qf(e, t);
    }
  }
  function If(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, i = t;
          switch (n.tag) {
            case 4:
              Sy(n, i);
              break e;
            case 22:
              n.memoizedState === null && If(n, i);
              break e;
            default:
              If(n, i);
          }
        }
        e = e.sibling;
      }
  }
  function xy(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, xy(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Hs(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Fe = null, Bt = !1;
  function Sn(e, t, n) {
    for (n = n.child; n !== null; )
      Ey(e, t, n), n = n.sibling;
  }
  function Ey(e, t, n) {
    if (Kt && typeof Kt.onCommitFiberUnmount == "function")
      try {
        Kt.onCommitFiberUnmount(hr, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Be || Et(n, t), Sn(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Be && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Be || Et(n, t), kr(n);
        var i = Fe, o = Bt;
        ka(n.type) && (Fe = n.stateNode, Bt = !1), Sn(
          e,
          t,
          n
        ), w0(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), Fe = i, Bt = o;
        break;
      case 5:
        Be || Et(n, t), kr(n);
      case 6:
        if (n.tag === 6 && kr(n), i = Fe, o = Bt, Fe = null, Sn(
          e,
          t,
          n
        ), Fe = i, Bt = o, Fe !== null)
          if (Bt)
            try {
              (Fe.nodeType === 9 ? Fe.body : Fe.nodeName === "HTML" ? Fe.ownerDocument.body : Fe).removeChild(n.stateNode), ze = !0;
            } catch (c) {
              qe(
                n,
                t,
                c
              );
            }
          else
            try {
              Fe.removeChild(n.stateNode), ze = !0;
            } catch (c) {
              qe(
                n,
                t,
                c
              );
            }
        break;
      case 18:
        Fe !== null && (Bt ? (e = Fe, f0(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), Yi(e)) : f0(Fe, n.stateNode));
        break;
      case 4:
        i = Fe, o = Bt, Fe = n.stateNode.containerInfo, Bt = !0, Sn(
          e,
          t,
          n
        ), Fe = i, Bt = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Ba(2, n, t), Be || Ba(4, n, t), Sn(
          e,
          t,
          n
        );
        break;
      case 1:
        Be || (Et(n, t), i = n.stateNode, typeof i.componentWillUnmount == "function" && oy(
          n,
          t,
          i
        )), Sn(
          e,
          t,
          n
        );
        break;
      case 21:
        Sn(
          e,
          t,
          n
        );
        break;
      case 22:
        Be = (i = Be) || n.memoizedState !== null, Sn(
          e,
          t,
          n
        ), Be = i;
        break;
      case 30:
        Et(n, t), Sn(
          e,
          t,
          n
        );
        break;
      case 7:
        Be || Et(n, t), Sn(
          e,
          t,
          n
        );
        break;
      default:
        Sn(
          e,
          t,
          n
        );
    }
  }
  function Ty(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Yi(e);
      } catch (n) {
        qe(t, t.return, n);
      }
    }
  }
  function Cy(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Yi(e);
      } catch (n) {
        qe(t, t.return, n);
      }
  }
  function pC(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new yy()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new yy()), t;
      default:
        throw Error(s(435, e.tag));
    }
  }
  function Uo(e, t) {
    var n = pC(e);
    t.forEach(function(i) {
      if (!n.has(i)) {
        n.add(i);
        var o = RC.bind(null, e, i);
        i.then(o, o);
      }
    });
  }
  function Ot(e, t, n) {
    var i = t.deletions;
    if (i !== null)
      for (var o = 0; o < i.length; o++) {
        var c = i[o], m = e, E = t, N = E;
        e: for (; N !== null; ) {
          switch (N.tag) {
            case 27:
              if (ka(N.type)) {
                Fe = N.stateNode, Bt = !1;
                break e;
              }
              break;
            case 5:
              Fe = N.stateNode, Bt = !1;
              break e;
            case 3:
            case 4:
              Fe = N.stateNode.containerInfo, Bt = !0;
              break e;
          }
          N = N.return;
        }
        if (Fe === null) throw Error(s(160));
        Ey(m, E, c), Fe = null, Bt = !1, m = c.alternate, m !== null && (m.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Ay(t, e, n), t = t.sibling;
  }
  var xn = null;
  function Ay(e, t, n) {
    var i = e.alternate, o = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (i = e.updateQueue, i = i !== null ? i.events : null, i !== null))
          for (var c = 0; c < i.length; c++) {
            var m = i[c];
            m.ref.impl = m.nextImpl;
          }
        Ot(t, e, n), Dt(e), o & 4 && (Ba(3, e, e.return), Pr(3, e), Ba(5, e, e.return));
        break;
      case 1:
        Ot(t, e, n), Dt(e), o & 512 && (Be || i === null || Et(i, i.return)), o & 64 && pt && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (c = xn, Ot(t, e, n), Dt(e), o & 512 && (Be || i === null || Et(i, i.return)), o & 4)
          if (o = i !== null ? i.memoizedState : null, n = e.memoizedState, i === null)
            if (n === null)
              if (e.stateNode === null)
                if (pt)
                  e.stateNode = o0(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, o = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        i = o.getElementsByTagName("title")[0], (!i || i[gr] || i[yt] || i.namespaceURI === "http://www.w3.org/2000/svg" || i.hasAttribute("itemprop")) && (i = o.createElement(t), o.head.insertBefore(
                          i,
                          o.querySelector("head > title")
                        )), Tt(i, t, n), i[yt] = e, ht(i), t = i;
                        break e;
                      case "link":
                        if (c = _0(
                          "link",
                          "href",
                          o
                        ).get(t + (n.href || ""))) {
                          for (m = 0; m < c.length; m++)
                            if (i = c[m], i.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && i.getAttribute("rel") === (n.rel == null ? null : n.rel) && i.getAttribute("title") === (n.title == null ? null : n.title) && i.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              c.splice(m, 1);
                              break t;
                            }
                        }
                        i = o.createElement(t), Tt(i, t, n), o.head.appendChild(i);
                        break;
                      case "meta":
                        if (c = _0(
                          "meta",
                          "content",
                          o
                        ).get(t + (n.content || ""))) {
                          for (m = 0; m < c.length; m++)
                            if (i = c[m], i.getAttribute("content") === (n.content == null ? null : "" + n.content) && i.getAttribute("name") === (n.name == null ? null : n.name) && i.getAttribute("property") === (n.property == null ? null : n.property) && i.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && i.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              c.splice(m, 1);
                              break t;
                            }
                        }
                        i = o.createElement(t), Tt(i, t, n), o.head.appendChild(i);
                        break;
                      default:
                        throw Error(s(468, t));
                    }
                    i[yt] = e, ht(i), t = i;
                  }
                  e.stateNode = t;
                }
              else
                pt || Ud(c, e.type, e.stateNode);
            else
              e.stateNode = M0(
                c,
                n,
                e.memoizedProps
              );
          else
            o !== n ? (o === null ? (t = i.stateNode, t === null || Be || t.parentNode.removeChild(t)) : o.count--, n === null ? pt || Ud(c, e.type, e.stateNode) : M0(c, n, e.memoizedProps)) : n === null && e.stateNode !== null && qf(
              e,
              e.memoizedProps,
              i.memoizedProps
            );
        break;
      case 27:
        Ot(t, e, n), Dt(e), o & 512 && (Be || i === null || Et(i, i.return)), i !== null && o & 4 && qf(
          e,
          e.memoizedProps,
          i.memoizedProps
        );
        break;
      case 5:
        if (c = Un, Un = !1, Ot(t, e, n), Un = c, Dt(e), o & 512 && (Be || i === null || Et(i, i.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            li(t, ""), ze = !0;
          } catch (k) {
            qe(e, e.return, k);
          }
        }
        o & 4 && e.stateNode != null && (t = e.memoizedProps, qf(
          e,
          t,
          i !== null ? i.memoizedProps : t
        )), o & 1024 && ($f = !0);
        break;
      case 6:
        if (Ot(t, e, n), Dt(e), o & 4) {
          if (e.stateNode === null)
            throw Error(s(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, ze = !0;
          } catch (k) {
            qe(e, e.return, k);
          }
        }
        break;
      case 3:
        if (ze = !1, Qo = null, c = xn, xn = Wr(t.containerInfo), Ot(t, e, n), xn = c, Dt(e), o & 4 && i !== null && i.memoizedState.isDehydrated)
          try {
            Yi(t.containerInfo);
          } catch (k) {
            qe(e, e.return, k);
          }
        $f && ($f = !1, wy(e)), ze = !1;
        break;
      case 4:
        o = Un, Un = pt, i = Kp(), c = xn, xn = Wr(
          e.stateNode.containerInfo
        ), Ot(t, e, n), Dt(e), xn = c, ze && Gr && (jo = !0), ze = i, Un = o;
        break;
      case 12:
        Ot(t, e, n), Dt(e);
        break;
      case 31:
        Ot(t, e, n), Dt(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Uo(e, t)));
        break;
      case 13:
        Ot(t, e, n), Dt(e), e.child.flags & 8192 && e.memoizedState !== null != (i !== null && i.memoizedState !== null) && (Ho = Xt()), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Uo(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, m = i !== null && i.memoizedState !== null;
        var E = pt, N = Be, H = Un;
        pt = E || c, Un = H || c, Be = N || m, Ot(t, e, n), Be = N, Un = H, pt = E, Dt(e), o & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || i === null || m || pt || Be || (t = m || Be, n = pt, i = Be, pt = c || pt, Be = t, La(e, 2), pt = n, Be = i), !c && Un || Qf(e, c)), o & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Uo(e, n))));
        break;
      case 19:
        Ot(t, e, n), Dt(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Uo(e, t)));
        break;
      case 30:
        o & 512 && (Be || i === null || Et(i, i.return)), o = Kp(), c = Gr, m = (n & 335544064) === n, E = e.memoizedProps, Gr = m && Qn(
          E.default,
          E.update
        ) !== "none", Ot(t, e, n), Dt(e), m && i !== null && ze && (e.flags |= 4), Gr = c, ze = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (Be || i === null || Et(i, i.return)), i && i.stateNode !== null && (i.stateNode._fragmentFiber = e);
      default:
        Ot(t, e, n), Dt(e);
    }
  }
  function Dt(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, i = e.return; i !== null; ) {
          if (cy(i)) {
            n = i;
            break;
          }
          i = i.return;
        }
        i = null;
        for (var o = e.return; o !== null; ) {
          if (Hf(o)) {
            var c = o.stateNode;
            i === null ? i = [c] : i.push(c);
          }
          if (Lf(o)) break;
          o = o.return;
        }
        var m = i;
        if (n == null) throw Error(s(160));
        switch (n.tag) {
          case 27:
            var E = n.stateNode, N = Yf(e);
            Oo(
              e,
              N,
              E,
              m
            );
            break;
          case 5:
            var H = n.stateNode;
            n.flags & 32 && (li(H, ""), n.flags &= -33);
            var k = Yf(e);
            Oo(
              e,
              k,
              H,
              m
            );
            break;
          case 3:
          case 4:
            var I = n.stateNode.containerInfo, U = Yf(e);
            Pf(
              e,
              U,
              I,
              m
            );
            break;
          default:
            throw Error(s(161));
        }
      } catch (Y) {
        qe(e, e.return, Y);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function wy(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        wy(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, qi = !0, t.reset(), qi = !1), e = e.sibling;
      }
  }
  function Ti(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Ry(t, e), t = t.sibling;
    else vy(t);
  }
  function Ry(e, t) {
    var n = e.alternate;
    if (n === null) kf(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Ff = Bn = !1, hy(), Ti(t, e), !Bn && !jo) {
            if (e = jn, e !== null)
              for (var i = 0; i < e.length; i += 3) {
                n = e[i];
                var o = e[i + 1];
                m0(n, e[i + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + o + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Ff = !0;
          }
          jn = null;
          break;
        case 5:
          Ti(t, e);
          break;
        case 4:
          i = Bn, Bn = !1, Ti(t, e), Bn && (jo = !0), Bn = i;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? kf(e, !1) : Ti(t, e));
          break;
        case 30:
          i = Bn, o = hy(), Bn = !1, Ti(t, e), Bn && (e.flags |= 4);
          var c = e.memoizedProps, m = e.stateNode;
          t = Fn(c, m), m = Fn(n.memoizedProps, m);
          var E = Qn(c.default, c.update);
          E === "none" ? t = !1 : (c = n.memoizedState, n.memoizedState = null, n = e.child, Ut = 0, t = Zf(
            e,
            n,
            t,
            m,
            E,
            c,
            !0
          ), Ut !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Di(
            e,
            e.memoizedProps.onUpdate
          ), jn = o) : o !== null && (o.push.apply(o, jn), jn = o), Bn = (e.flags & 32) !== 0 ? !0 : i;
          break;
        default:
          Ti(t, e);
      }
  }
  function Ln(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        by(e, t.alternate, t), t = t.sibling;
  }
  function La(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, i = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Ba(4, n, n.return), La(
            n,
            i
          );
          break;
        case 1:
          Et(n, n.return);
          var o = n.stateNode;
          typeof o.componentWillUnmount == "function" && oy(
            n,
            n.return,
            o
          ), La(
            n,
            i
          );
          break;
        case 27:
          (i & 2) !== 0 && w0(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          Et(n, n.return), n.tag !== 5 && n.tag !== 27 || kr(n), La(
            n,
            i
          );
          break;
        case 6:
          kr(n);
          break;
        case 26:
          Et(n, n.return), o = n.stateNode, n.memoizedState !== null || o === null || Be || o.parentNode.removeChild(o), La(
            n,
            i
          );
          break;
        case 22:
          n.memoizedState === null && La(
            n,
            i
          );
          break;
        case 30:
          Et(n, n.return), La(
            n,
            i
          );
          break;
        case 7:
          Et(n, n.return);
        default:
          La(
            n,
            i
          );
      }
      e = e.sibling;
    }
  }
  function En(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var i = t.alternate, o = e, c = t, m = c.flags, E = (n & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          En(
            o,
            c,
            n
          ), Pr(4, c);
          break;
        case 1:
          if (En(
            o,
            c,
            n
          ), i = c, o = i.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch (k) {
              qe(i, i.return, k);
            }
          if (i = c, o = i.updateQueue, o !== null) {
            var N = i.stateNode;
            try {
              var H = o.shared.hiddenCallbacks;
              if (H !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < H.length; o++)
                  Fg(H[o], N);
            } catch (k) {
              qe(i, i.return, k);
            }
          }
          E && m & 64 && sy(c), _n(c, c.return);
          break;
        case 27:
          (n & 2) !== 0 && fy(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || uy(c), En(
            o,
            c,
            n
          ), E && i === null && m & 4 && Vf(c), _n(c, c.return);
          break;
        case 6:
          uy(c);
          break;
        case 26:
          N = c.stateNode, c.memoizedState !== null || N === null || pt || Ud(
            Wr(N.ownerDocument),
            c.type,
            N
          ), En(
            o,
            c,
            n
          ), E && i === null && m & 4 && Vf(c), _n(c, c.return);
          break;
        case 12:
          En(
            o,
            c,
            n
          );
          break;
        case 31:
          En(
            o,
            c,
            n
          ), E && m & 4 && Ty(o, c);
          break;
        case 13:
          En(
            o,
            c,
            n
          ), E && m & 4 && Cy(o, c);
          break;
        case 22:
          c.memoizedState === null && En(
            o,
            c,
            n
          ), _n(c, c.return);
          break;
        case 30:
          En(
            o,
            c,
            n
          ), _n(c, c.return);
          break;
        case 7:
          _n(c, c.return);
        default:
          En(
            o,
            c,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Jf(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Or(n));
  }
  function Wf(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && Or(e));
  }
  function dn(e, t, n, i) {
    var o = (n & 335544064) === n;
    if (t.subtreeFlags & (o ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Ny(
          e,
          t,
          n,
          i
        ), t = t.sibling;
    else o && gy(t);
  }
  function Ny(e, t, n, i) {
    var o = (n & 335544064) === n;
    o && t.alternate === null && t.return !== null && t.return.alternate !== null && _o(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        dn(
          e,
          t,
          n,
          i
        ), c & 2048 && Pr(9, t);
        break;
      case 1:
        dn(
          e,
          t,
          n,
          i
        );
        break;
      case 3:
        dn(
          e,
          t,
          n,
          i
        ), o && Ff && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && Or(c)));
        break;
      case 12:
        if (c & 2048) {
          dn(
            e,
            t,
            n,
            i
          ), c = t.stateNode;
          try {
            var m = t.memoizedProps, E = m.id, N = m.onPostCommit;
            typeof N == "function" && N(
              E,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (H) {
            qe(t, t.return, H);
          }
        } else
          dn(
            e,
            t,
            n,
            i
          );
        break;
      case 31:
        dn(
          e,
          t,
          n,
          i
        );
        break;
      case 13:
        dn(
          e,
          t,
          n,
          i
        );
        break;
      case 23:
        break;
      case 22:
        m = t.stateNode, E = t.alternate, t.memoizedState !== null ? (o && E !== null && E.memoizedState === null && _o(E), m._visibility & 2 ? dn(
          e,
          t,
          n,
          i
        ) : Xr(
          e,
          t
        )) : (o && E !== null && E.memoizedState !== null && _o(t), m._visibility & 2 ? dn(
          e,
          t,
          n,
          i
        ) : (m._visibility |= 2, Ci(
          e,
          t,
          n,
          i,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && Jf(E, t);
        break;
      case 24:
        dn(
          e,
          t,
          n,
          i
        ), c & 2048 && Wf(t.alternate, t);
        break;
      case 30:
        o && (c = t.alternate, c !== null && (zn(c.child, !0), zn(t.child, !0))), dn(
          e,
          t,
          n,
          i
        );
        break;
      default:
        dn(
          e,
          t,
          n,
          i
        );
    }
  }
  function Ci(e, t, n, i, o) {
    for (o = o && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, m = t, E = n, N = i, H = m.flags;
      switch (m.tag) {
        case 0:
        case 11:
        case 15:
          Ci(
            c,
            m,
            E,
            N,
            o
          ), Pr(8, m);
          break;
        case 23:
          break;
        case 22:
          var k = m.stateNode;
          m.memoizedState !== null ? k._visibility & 2 ? Ci(
            c,
            m,
            E,
            N,
            o
          ) : Xr(
            c,
            m
          ) : (k._visibility |= 2, Ci(
            c,
            m,
            E,
            N,
            o
          )), o && H & 2048 && Jf(
            m.alternate,
            m
          );
          break;
        case 24:
          Ci(
            c,
            m,
            E,
            N,
            o
          ), o && H & 2048 && Wf(m.alternate, m);
          break;
        default:
          Ci(
            c,
            m,
            E,
            N,
            o
          );
      }
      t = t.sibling;
    }
  }
  function Xr(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, i = t, o = i.flags;
        switch (i.tag) {
          case 22:
            Xr(n, i), o & 2048 && Jf(
              i.alternate,
              i
            );
            break;
          case 24:
            Xr(n, i), o & 2048 && Wf(i.alternate, i);
            break;
          default:
            Xr(n, i);
        }
        t = t.sibling;
      }
  }
  var Ol = 8192;
  function Dl(e, t, n) {
    if (e.subtreeFlags & Ol)
      for (e = e.child; e !== null; )
        Oy(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function Oy(e, t, n) {
    switch (e.tag) {
      case 26:
        Dl(
          e,
          t,
          n
        ), e.flags & Ol && (e.memoizedState !== null ? xA(
          n,
          xn,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && B0(n, e)));
        break;
      case 5:
        Dl(
          e,
          t,
          n
        ), e.flags & Ol && (e = e.stateNode, (t & 335544128) === t && B0(n, e));
        break;
      case 3:
      case 4:
        var i = xn;
        xn = Wr(e.stateNode.containerInfo), Dl(
          e,
          t,
          n
        ), xn = i;
        break;
      case 22:
        e.memoizedState === null && (i = e.alternate, i !== null && i.memoizedState !== null ? (i = Ol, Ol = 16777216, Dl(
          e,
          t,
          n
        ), Ol = i) : Dl(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & Ol) !== 0 && (i = e.memoizedProps.name, i != null && i !== "auto")) {
          var o = e.stateNode;
          o.paired = null, It === null && (It = /* @__PURE__ */ new Map()), It.set(i, o);
        }
        Dl(
          e,
          t,
          n
        );
        break;
      default:
        Dl(
          e,
          t,
          n
        );
    }
  }
  function Dy(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Kr(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var i = t[n];
          gt = i, _y(
            i,
            e
          );
        }
      Dy(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        My(e), e = e.sibling;
  }
  function My(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Kr(e), e.flags & 2048 && Ba(9, e, e.return);
        break;
      case 3:
        Kr(e);
        break;
      case 12:
        Kr(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Bo(e)) : Kr(e);
        break;
      default:
        Kr(e);
    }
  }
  function Bo(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var i = t[n];
          gt = i, _y(
            i,
            e
          );
        }
      Dy(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          Ba(8, t, t.return), Bo(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Bo(t));
          break;
        default:
          Bo(t);
      }
      e = e.sibling;
    }
  }
  function _y(e, t) {
    for (; gt !== null; ) {
      var n = gt;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          Ba(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var i = n.memoizedState.cachePool.pool;
            i != null && i.refCount++;
          }
          break;
        case 24:
          Or(n.memoizedState.cache);
      }
      if (i = n.child, i !== null) i.return = n, gt = i;
      else
        e: for (n = e; gt !== null; ) {
          i = gt;
          var o = i.sibling, c = i.return;
          if (xy(i), i === n) {
            gt = null;
            break e;
          }
          if (o !== null) {
            o.return = c, gt = o;
            break e;
          }
          gt = c;
        }
    }
  }
  var gC = {
    getCacheForType: function(e) {
      var t = bt(at), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return bt(at).controller.signal;
    }
  }, vC = typeof WeakMap == "function" ? WeakMap : Map, Ue = 0, Xe = null, we = null, Ne = 0, Ve = 0, Jt = null, Ha = !1, Ai = !1, ed = !1, ia = 0, Je = 0, Va = 0, Ml = 0, Lo = 0, Wt = 0, wi = 0, Zr = null, Lt = null, td = !1, Ho = 0, jy = 0, Vo = 1 / 0, qo = null, qa = null, Qe = 0, Tn = null, _l = null, Hn = 0, nd = 0, ad = null, zy = null, Ri = null, Ni = null, Oi = null, $r = 0, Yo = null;
  function en() {
    return (Ue & 2) !== 0 && Ne !== 0 ? Ne & -Ne : re.T !== null ? hd() : Lp();
  }
  function Uy() {
    if (Wt === 0)
      if ((Ne & 536870912) === 0 || Ae) {
        var e = zs;
        zs <<= 1, (zs & 3932160) === 0 && (zs = 262144), Wt = e;
      } else Wt = 536870912;
    return e = St.current, e !== null && (e.flags |= 32), Wt;
  }
  function Di(e, t) {
    if (t != null) {
      var n = e.stateNode, i = n.ref;
      i === null && (i = n.ref = p0(
        Fn(e.memoizedProps, n)
      )), Ni === null && (Ni = []), Ni.push(t.bind(null, i));
    }
  }
  function Ht(e, t, n) {
    (e === Xe && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null) && (Mi(e, 0), Ya(
      e,
      Ne,
      Wt,
      !1
    )), pr(e, n), ((Ue & 2) === 0 || e !== Xe) && (e === Xe && ((Ue & 2) === 0 && (Ml |= n), Je === 4 && Ya(
      e,
      Ne,
      Wt,
      !1
    )), Vn(e));
  }
  function By(e, t, n) {
    if ((Ue & 6) !== 0) throw Error(s(327));
    var i = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || mr(e, t), o = i ? SC(e, t) : id(e, t, !0), c = i;
    do {
      if (o === 0) {
        Ai && !i && Ya(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, c && !yC(n)) {
          o = id(e, t, !1), c = !1;
          continue;
        }
        if (o === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var m = 0;
          else
            m = e.pendingLanes & -536870913, m = m !== 0 ? m : m & 536870912 ? 536870912 : 0;
          if (m !== 0) {
            t = m;
            e: {
              var E = e;
              o = Zr;
              var N = E.current.memoizedState.isDehydrated;
              if (N && (Mi(E, m).flags |= 256), m = id(
                E,
                m,
                !1
              ), m !== 2 && m !== 6) {
                if (ed && !N) {
                  E.errorRecoveryDisabledLanes |= c, Ml |= c, o = 4;
                  break e;
                }
                c = Lt, Lt = o, c !== null && (Lt === null ? Lt = c : Lt.push.apply(
                  Lt,
                  c
                ));
              }
              o = m;
            }
            if (c = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          Mi(e, 0), Ya(e, t, 0, !0);
          break;
        }
        e: {
          switch (i = e, c = o, c) {
            case 0:
            case 1:
              throw Error(s(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              Ya(
                i,
                t,
                Wt,
                !Ha
              );
              break e;
            case 2:
              Lt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(s(329));
          }
          if ((t & 62914560) === t && (o = Ho + 300 - Xt(), 10 < o)) {
            if (Ya(
              i,
              t,
              Wt,
              !Ha
            ), Bs(i, 0, !0) !== 0) break e;
            Hn = t, i.timeoutHandle = Cd(
              Ly.bind(
                null,
                i,
                n,
                Lt,
                qo,
                td,
                t,
                Wt,
                Ml,
                wi,
                Ha,
                c,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break e;
          }
          Ly(
            i,
            n,
            Lt,
            qo,
            td,
            t,
            Wt,
            Ml,
            wi,
            Ha,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Vn(e);
  }
  function Ly(e, t, n, i, o, c, m, E, N, H, k, I, U, Y) {
    e.timeoutHandle = -1;
    var ie = t.subtreeFlags, ce = (c & 335544064) === c;
    if (I = null, (ce || ie & 8192 || (ie & 16785408) === 16785408) && (I = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: On
    }, It = null, Oy(
      t,
      c,
      I
    ), ce && (ie = I, ce = e.containerInfo, ce = (ce.nodeType === 9 ? ce : ce.ownerDocument).__reactViewTransition, ce != null && (ie.count++, ie.waitingForViewTransition = !0, ie = ns.bind(ie), ce.finished.then(ie, ie))), ie = (c & 62914560) === c ? Ho - Xt() : (c & 4194048) === c ? jy - Xt() : 0, ie = EA(
      I,
      ie
    ), ie !== null)) {
      Hn = c, e.cancelPendingCommit = ie(
        Xy.bind(
          null,
          e,
          t,
          c,
          n,
          i,
          o,
          m,
          E,
          N,
          H,
          k,
          I,
          null,
          U,
          Y
        )
      ), Ya(e, c, m, !H);
      return;
    }
    Xy(
      e,
      t,
      c,
      n,
      i,
      o,
      m,
      E,
      N,
      H,
      k,
      I
    );
  }
  function yC(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var i = 0; i < n.length; i++) {
          var o = n[i], c = o.getSnapshot;
          o = o.value;
          try {
            if (!Ft(c(), o)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null)
        n.return = t, t = n;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function Ya(e, t, n, i) {
    t = _p(e, t), t &= ~Lo, t &= ~Ml, e.suspendedLanes |= t, e.pingedLanes &= ~t, i && (e.warmLanes |= t), i = e.expirationTimes;
    for (var o = t; 0 < o; ) {
      var c = 31 - Zt(o), m = 1 << c;
      i[c] = -1, o &= ~m;
    }
    n !== 0 && zp(e, n, t);
  }
  function Po() {
    return (Ue & 6) === 0 ? (Fr(0), !1) : !0;
  }
  function ld() {
    if (we !== null) {
      if (Ve === 0)
        var e = we.return;
      else
        e = we, Wn = bl = null, df(e), vi = null, _r = 0, e = we;
      for (; e !== null; )
        ry(e.alternate, e), e = e.return;
      we = null;
    }
  }
  function Mi(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, PC(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Hn = 0, ld(), Xe = e, we = n = In(e.current, null), Ne = t, Ve = 0, Jt = null, Ha = !1, Ai = mr(e, t), ed = !1, wi = Wt = Lo = Ml = Va = Je = 0, Lt = Zr = null, td = !1, ia = _p(e, t), Fs(), n;
  }
  function Hy(e, t) {
    Ee = null, re.H = xo, t === gi || t === ro ? (t = Xg(), Ve = 3) : t === Jc ? (t = Xg(), Ve = 4) : Ve = t === Rf ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Jt = t, we === null && (Je = 1, Eo(
      e,
      on(t, e.current)
    ));
  }
  function Vy() {
    var e = St.current;
    return e === null ? !0 : (Ne & 4194048) === Ne ? At === null : (Ne & 62914560) === Ne || (Ne & 536870912) !== 0 ? e === At : !1;
  }
  function qy() {
    var e = re.H;
    return re.H = xo, e === null ? xo : e;
  }
  function Yy() {
    var e = re.A;
    return re.A = gC, e;
  }
  function ko() {
    Je = 4, Ha || (Ne & 4194048) !== Ne && St.current !== null || (Ai = !0), (Va & 134217727) === 0 && (Ml & 134217727) === 0 || Xe === null || Ya(
      Xe,
      Ne,
      Wt,
      !1
    );
  }
  function id(e, t, n) {
    var i = Ue;
    Ue |= 2;
    var o = qy(), c = Yy();
    (Xe !== e || Ne !== t) && (qo = null, Mi(e, t)), t = !1;
    var m = Je;
    e: do
      try {
        if (Ve !== 0 && we !== null) {
          var E = we, N = Jt;
          switch (Ve) {
            case 8:
              ld(), m = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              St.current === null && (t = !0);
              var H = Ve;
              if (Ve = 0, Jt = null, _i(e, E, N, H), n && Ai) {
                m = 0;
                break e;
              }
              break;
            default:
              H = Ve, Ve = 0, Jt = null, _i(e, E, N, H);
          }
        }
        bC(), m = Je;
        break;
      } catch (k) {
        Hy(e, k);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Wn = bl = null, Ue = i, re.H = o, re.A = c, we === null && (Xe = null, Ne = 0, Fs()), m;
  }
  function bC() {
    for (; we !== null; ) Py(we);
  }
  function SC(e, t) {
    var n = Ue;
    Ue |= 2;
    var i = qy(), o = Yy();
    Xe !== e || Ne !== t ? (qo = null, Vo = Xt() + 500, Mi(e, t)) : Ai = mr(
      e,
      t
    );
    e: do
      try {
        if (Ve !== 0 && we !== null) {
          t = we;
          var c = Jt;
          t: switch (Ve) {
            case 1:
              Ve = 0, Jt = null, _i(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (kg(c)) {
                Ve = 0, Jt = null, ky(t);
                break;
              }
              t = function() {
                Ve !== 2 && Ve !== 9 || Xe !== e || (Ve = 7), Vn(e);
              }, c.then(t, t);
              break e;
            case 3:
              Ve = 7;
              break e;
            case 4:
              Ve = 5;
              break e;
            case 7:
              kg(c) ? (Ve = 0, Jt = null, ky(t)) : (Ve = 0, Jt = null, _i(e, t, c, 7));
              break;
            case 5:
              var m = null;
              switch (we.tag) {
                case 26:
                  m = we.memoizedState;
                case 5:
                case 27:
                  var E = we;
                  if (m ? z0(m) : E.stateNode.complete) {
                    Ve = 0, Jt = null;
                    var N = E.sibling;
                    if (N !== null) we = N;
                    else {
                      var H = E.return;
                      H !== null ? (we = H, Go(H)) : we = null;
                    }
                    break t;
                  }
              }
              Ve = 0, Jt = null, _i(e, t, c, 5);
              break;
            case 6:
              Ve = 0, Jt = null, _i(e, t, c, 6);
              break;
            case 8:
              ld(), Je = 6;
              break e;
            default:
              throw Error(s(462));
          }
        }
        xC();
        break;
      } catch (k) {
        Hy(e, k);
      }
    while (!0);
    return Wn = bl = null, re.H = i, re.A = o, Ue = n, we !== null ? 0 : (Xe = null, Ne = 0, Fs(), Je);
  }
  function xC() {
    for (; we !== null && !H2(); )
      Py(we);
  }
  function Py(e) {
    var t = ly(e.alternate, e, ia);
    e.memoizedProps = e.pendingProps, t === null ? Go(e) : we = t;
  }
  function ky(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Iv(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ne
        );
        break;
      case 11:
        t = Iv(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ne
        );
        break;
      case 5:
        df(t);
        var i = t;
        i === mt && (Ae ? (to(i), i.tag === 5 && i.stateNode != null && (Ze = i.stateNode)) : (to(i), Ae = !0));
      default:
        ry(n, t), t = we = _g(t, ia), t = ly(n, t, ia);
    }
    e.memoizedProps = e.pendingProps, t === null ? Go(e) : we = t;
  }
  function _i(e, t, n, i) {
    Wn = bl = null, df(t), vi = null, _r = 0;
    var o = t.return;
    try {
      if (oC(
        e,
        o,
        t,
        n,
        Ne
      )) {
        Je = 1, Eo(
          e,
          on(n, e.current)
        ), we = null;
        return;
      }
    } catch (c) {
      if (o !== null) throw we = o, c;
      Je = 1, Eo(
        e,
        on(n, e.current)
      ), we = null;
      return;
    }
    t.flags & 32768 ? (Ae || i === 1 ? e = !0 : Ai || (Ne & 536870912) !== 0 ? e = !1 : (Ha = e = !0, (i === 2 || i === 9 || i === 3 || i === 6) && (i = St.current, i !== null && i.tag === 13 && (i.flags |= 16384))), Gy(t, e)) : Go(t);
  }
  function Go(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Gy(
          t,
          Ha
        );
        return;
      }
      e = t.return;
      var n = dC(
        t.alternate,
        t,
        ia
      );
      if (n !== null) {
        we = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        we = t;
        return;
      }
      we = t = e;
    } while (t !== null);
    Je === 0 && (Je = 5);
  }
  function Gy(e, t) {
    do {
      var n = hC(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, we = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        we = e;
        return;
      }
      we = e = n;
    } while (e !== null);
    Je = 6, we = null;
  }
  function Xy(e, t, n, i, o, c, m, E, N, H, k, I) {
    e.cancelPendingCommit = null;
    do
      Xo();
    while (Qe !== 0);
    if ((Ue & 6) !== 0) throw Error(s(327));
    if (t !== null) {
      if (t === e.current) throw Error(s(177));
      e === Xe && (we = Xe = null, Ne = 0), _l = t, Tn = e, Hn = n, ad = o, zy = i, EC(
        e,
        t,
        n,
        m,
        E,
        N,
        I
      );
    }
  }
  function EC(e, t, n, i, o, c, m) {
    var E = t.lanes | t.childLanes;
    if (nd = E, E |= Vc, $2(
      e,
      n,
      E,
      i,
      o,
      c
    ), Ni = null, (n & 335544064) === n ? (Oi = QT(e), i = 10262) : (Oi = null, i = 10256), (t.subtreeFlags & i) !== 0 || (t.flags & i) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, NC(_s, function() {
      return ud(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Do = !1, i = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || i) {
      i = re.T, re.T = null, o = pe.p, pe.p = 2, c = Ue, Ue |= 4;
      try {
        mC(e, t, n);
      } finally {
        Ue = c, pe.p = o, re.T = i;
      }
    }
    Qe = 1, Do ? Ri = $C(
      m,
      e.containerInfo,
      Oi,
      rd,
      sd,
      CC,
      od,
      ud,
      TC
    ) : (rd(), sd(), od());
  }
  function TC(e) {
    if (Qe !== 0) {
      var t = Tn.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function CC() {
    Qe === 3 && (Qe = 0, Ry(_l, Tn), Qe = 4);
  }
  function rd() {
    if (Qe === 1) {
      Qe = 0;
      var e = Tn, t = _l, n = Hn, i = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || i) {
        i = re.T, re.T = null;
        var o = pe.p;
        pe.p = 2;
        var c = Ue;
        Ue |= 4;
        try {
          Gr = jo = !1, Ay(t, e, n), n = xd;
          var m = Eg(e.containerInfo), E = n.focusedElem, N = n.selectionRange;
          if (m !== E && E && E.ownerDocument && xg(
            E.ownerDocument.documentElement,
            E
          )) {
            if (N !== null && zc(E)) {
              var H = N.start, k = N.end;
              if (k === void 0 && (k = H), "selectionStart" in E)
                E.selectionStart = H, E.selectionEnd = Math.min(
                  k,
                  E.value.length
                );
              else {
                var I = E.ownerDocument || document, U = I && I.defaultView || window;
                if (U.getSelection) {
                  var Y = U.getSelection(), ie = E.textContent.length, ce = Math.min(N.start, ie), Te = N.end === void 0 ? ce : Math.min(N.end, ie);
                  !Y.extend && ce > Te && (m = Te, Te = ce, ce = m);
                  var L = Sg(
                    E,
                    ce
                  ), _ = Sg(
                    E,
                    Te
                  );
                  if (L && _ && (Y.rangeCount !== 1 || Y.anchorNode !== L.node || Y.anchorOffset !== L.offset || Y.focusNode !== _.node || Y.focusOffset !== _.offset)) {
                    var V = I.createRange();
                    V.setStart(L.node, L.offset), Y.removeAllRanges(), ce > Te ? (Y.addRange(V), Y.extend(_.node, _.offset)) : (V.setEnd(_.node, _.offset), Y.addRange(V));
                  }
                }
              }
            }
            for (I = [], Y = E; Y = Y.parentNode; )
              Y.nodeType === 1 && I.push({
                element: Y,
                left: Y.scrollLeft,
                top: Y.scrollTop
              });
            for (typeof E.focus == "function" && E.focus(), E = 0; E < I.length; E++) {
              var Q = I[E];
              Q.element.scrollLeft = Q.left, Q.element.scrollTop = Q.top;
            }
          }
          qi = !!Sd, xd = Sd = null;
        } finally {
          Ue = c, pe.p = o, re.T = i;
        }
      }
      e.current = t, Qe = 2;
    }
  }
  function sd() {
    if (Qe === 2) {
      Qe = 0;
      var e = Tn, t = _l, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = re.T, re.T = null;
        var i = pe.p;
        pe.p = 2;
        var o = Ue;
        Ue |= 4;
        try {
          by(e, t.alternate, t);
        } finally {
          Ue = o, pe.p = i, re.T = n;
        }
      }
      Qe = 3;
    }
  }
  function od() {
    if (Qe === 4 || Qe === 3) {
      Qe = 0;
      var e = Ri;
      Ri = null, V2();
      var t = Tn, n = _l, i = Hn, o = zy, c = (i & 335544064) === i ? 10262 : 10256;
      if ((n.subtreeFlags & c) !== 0 || (n.flags & c) !== 0 ? Qe = 5 : (Qe = 0, _l = Tn = null, Ky(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (qa = null), gc(i), n = n.stateNode, Kt && typeof Kt.onCommitFiberRoot == "function")
        try {
          Kt.onCommitFiberRoot(
            hr,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        n = re.T, c = pe.p, pe.p = 2, re.T = null;
        try {
          for (var m = t.onRecoverableError, E = 0; E < o.length; E++) {
            var N = o[E];
            m(N.value, {
              componentStack: N.stack
            });
          }
        } finally {
          re.T = n, pe.p = c;
        }
      }
      if (o = Ni, m = Oi, Oi = null, o !== null && (Ni = null, m === null && (m = []), e !== null))
        for (N = 0; N < o.length; N++)
          n = (0, o[N])(
            m
          ), n !== void 0 && e.finished.finally(n);
      (Hn & 3) !== 0 && Xo(), Vn(t), c = t.pendingLanes, (i & 261930) !== 0 && (c & 42) !== 0 ? t === Yo ? $r++ : ($r = 0, Yo = t) : ($r = 0, Yo = null), Fr(0);
    }
  }
  function Ky(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, Or(t)));
  }
  function Xo() {
    return Ri !== null && (Ri.skipTransition(), Ri = null), rd(), sd(), od(), ud();
  }
  function ud() {
    if (Qe !== 5) return !1;
    var e = Tn, t = nd;
    nd = 0;
    var n = gc(Hn), i = re.T, o = pe.p;
    try {
      pe.p = 32 > n ? 32 : n, re.T = null, n = ad, ad = null;
      var c = Tn, m = Hn;
      if (Qe = 0, _l = Tn = null, Hn = 0, (Ue & 6) !== 0) throw Error(s(331));
      var E = Ue;
      if (Ue |= 4, My(c.current), Ny(
        c,
        c.current,
        m,
        n
      ), Ue = E, Fr(0, !1), Kt && typeof Kt.onPostCommitFiberRoot == "function")
        try {
          Kt.onPostCommitFiberRoot(hr, c);
        } catch {
        }
      return !0;
    } finally {
      pe.p = o, re.T = i, Ky(e, t);
    }
  }
  function Zy(e, t, n) {
    t = on(n, t), t = wf(e.stateNode, t, 2), e = _a(e, t, 2), e !== null && (pr(e, 2), Vn(e));
  }
  function qe(e, t, n) {
    if (e.tag === 3)
      Zy(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Zy(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var i = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof i.componentDidCatch == "function" && (qa === null || !qa.has(i))) {
            e = on(n, e), n = kv(2), i = _a(t, n, 2), i !== null && (Gv(
              n,
              i,
              t,
              e
            ), pr(i, 2), Vn(i));
            break;
          }
        }
        t = t.return;
      }
  }
  function cd(e, t, n) {
    var i = e.pingCache;
    if (i === null) {
      i = e.pingCache = new vC();
      var o = /* @__PURE__ */ new Set();
      i.set(t, o);
    } else
      o = i.get(t), o === void 0 && (o = /* @__PURE__ */ new Set(), i.set(t, o));
    o.has(n) || (ed = !0, o.add(n), e = AC.bind(null, e, t, n), t.then(e, e));
  }
  function AC(e, t, n) {
    var i = e.pingCache;
    i !== null && i.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, Xe === e && (Ne & n) === n && ((Je === 4 || Je === 3 && (Ne & 62914560) === Ne && 300 > Xt() - Ho) && (Ue & 2) === 0 ? Mi(e, 0) : Lo |= n, wi === Ne && (wi = 0)), Vn(e);
  }
  function $y(e, t) {
    t === 0 && (t = jp()), e = gl(e, t), e !== null && (pr(e, t), Vn(e));
  }
  function wC(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), $y(e, n);
  }
  function RC(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var i = e.stateNode, o = e.memoizedState;
        o !== null && (n = o.retryLane);
        break;
      case 19:
        i = e.stateNode;
        break;
      case 22:
        i = e.stateNode._retryCache;
        break;
      default:
        throw Error(s(314));
    }
    i !== null && i.delete(t), $y(e, n);
  }
  function NC(e, t) {
    return dc(e, t);
  }
  var ji = null, zi = null, fd = !1, Ko = !1, dd = !1, Pa = 0;
  function Vn(e) {
    e !== zi && e.next === null && (zi === null ? ji = zi = e : zi = zi.next = e), Ko = !0, fd || (fd = !0, DC());
  }
  function Fr(e, t) {
    if (!dd && Ko) {
      dd = !0;
      do
        for (var n = !1, i = ji; i !== null; ) {
          if (e !== 0) {
            var o = i.pendingLanes;
            if (o === 0) var c = 0;
            else {
              var m = i.suspendedLanes, E = i.pingedLanes;
              c = (1 << 31 - Zt(42 | e) + 1) - 1, c &= o & ~(m & ~E), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (n = !0, Jy(i, c));
          } else
            c = Ne, c = Bs(
              i,
              i === Xe ? c : 0,
              i.cancelPendingCommit !== null || i.timeoutHandle !== -1
            ), (c & 3) === 0 || mr(i, c) || (n = !0, Jy(i, c));
          i = i.next;
        }
      while (n);
      dd = !1;
    }
  }
  function OC() {
    Fy();
  }
  function Fy() {
    Ko = fd = !1;
    var e = 0;
    Pa !== 0 && YC() && (e = Pa);
    for (var t = Xt(), n = null, i = ji; i !== null; ) {
      var o = i.next, c = Qy(i, t);
      c === 0 ? (i.next = null, n === null ? ji = o : n.next = o, o === null && (zi = n)) : (n = i, (e !== 0 || (c & 3) !== 0) && (Ko = !0)), i = o;
    }
    Qe !== 0 && Qe !== 5 || Fr(e), Pa !== 0 && (Pa = 0);
  }
  function Qy(e, t) {
    for (var n = e.suspendedLanes, i = e.pingedLanes, o = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var m = 31 - Zt(c), E = 1 << m, N = o[m];
      N === -1 ? ((E & n) === 0 || (E & i) !== 0) && (o[m] = Z2(E, t)) : N <= t && (e.expiredLanes |= E), c &= ~E;
    }
    if (t = Xe, n = Ne, n = Bs(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), i = e.callbackNode, n === 0 || e === t && (Ve === 2 || Ve === 9) || e.cancelPendingCommit !== null)
      return i !== null && i !== null && hc(i), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || mr(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (i !== null && hc(i), gc(n)) {
        case 2:
        case 8:
          n = Dp;
          break;
        case 32:
          n = _s;
          break;
        case 268435456:
          n = Mp;
          break;
        default:
          n = _s;
      }
      return i = Iy.bind(null, e), n = dc(n, i), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return i !== null && i !== null && hc(i), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Iy(e, t) {
    if (Qe !== 0 && Qe !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (Xo() && e.callbackNode !== n)
      return null;
    var i = Ne;
    return i = Bs(
      e,
      e === Xe ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), i === 0 ? null : (By(e, i, t), Qy(e, Xt()), e.callbackNode != null && e.callbackNode === n ? Iy.bind(null, e) : null);
  }
  function Jy(e, t) {
    if (Xo()) return null;
    By(e, t, !0);
  }
  function DC() {
    kC(function() {
      (Ue & 6) !== 0 ? dc(
        Op,
        OC
      ) : Fy();
    });
  }
  function hd() {
    if (Pa === 0) {
      var e = El;
      e === 0 && (e = js, js <<= 1, (js & 261888) === 0 && (js = 256)), Pa = e;
    }
    return Pa;
  }
  function Wy(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : Ys(e);
  }
  function MC(e, t, n, i, o) {
    if (t === "submit" && n && n.stateNode === o) {
      var c = Wy(
        (o[jt] || null).action
      ), m = i.submitter;
      m && (t = (t = m[jt] || null) ? Wy(t.formAction) : m.getAttribute("formAction"), t !== null && (c = t, m = null));
      var E = new Xs(
        "action",
        "action",
        null,
        i,
        o
      );
      e.push({
        event: E,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (i.defaultPrevented) {
                if (Pa !== 0) {
                  var N = new FormData(o, m);
                  xf(
                    n,
                    {
                      pending: !0,
                      data: N,
                      method: o.method,
                      action: c
                    },
                    null,
                    N
                  );
                }
              } else
                typeof c == "function" && (E.preventDefault(), N = new FormData(o, m), xf(
                  n,
                  {
                    pending: !0,
                    data: N,
                    method: o.method,
                    action: c
                  },
                  c,
                  N
                ));
            },
            currentTarget: o
          }
        ]
      });
    }
  }
  for (var md = 0; md < Hc.length; md++) {
    var pd = Hc[md], _C = pd.toLowerCase(), jC = pd[0].toUpperCase() + pd.slice(1);
    bn(
      _C,
      "on" + jC
    );
  }
  bn(Ag, "onAnimationEnd"), bn(wg, "onAnimationIteration"), bn(Rg, "onAnimationStart"), bn("dblclick", "onDoubleClick"), bn("focusin", "onFocus"), bn("focusout", "onBlur"), bn(PT, "onTransitionRun"), bn(kT, "onTransitionStart"), bn(GT, "onTransitionCancel"), bn(Ng, "onTransitionEnd"), ni("onMouseEnter", ["mouseout", "mouseover"]), ni("onMouseLeave", ["mouseout", "mouseover"]), ni("onPointerEnter", ["pointerout", "pointerover"]), ni("onPointerLeave", ["pointerout", "pointerover"]), hl(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), hl(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), hl("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), hl(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), hl(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), hl(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Qr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), zC = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Qr)
  );
  function e0(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var i = e[n], o = i.event;
      i = i.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var m = i.length - 1; 0 <= m; m--) {
            var E = i[m], N = E.instance, H = E.currentTarget;
            if (E = E.listener, N !== c && o.isPropagationStopped())
              break e;
            c = E, o.currentTarget = H;
            try {
              c(o);
            } catch (k) {
              $s(k);
            }
            o.currentTarget = null, c = N;
          }
        else
          for (m = 0; m < i.length; m++) {
            if (E = i[m], N = E.instance, H = E.currentTarget, E = E.listener, N !== c && o.isPropagationStopped())
              break e;
            c = E, o.currentTarget = H;
            try {
              c(o);
            } catch (k) {
              $s(k);
            }
            o.currentTarget = null, c = N;
          }
      }
    }
  }
  function Re(e, t) {
    var n = t[Vp];
    n === void 0 && (n = t[Vp] = /* @__PURE__ */ new Set());
    var i = e + "__bubble";
    n.has(i) || (t0(t, e, 2, !1), n.add(i));
  }
  function gd(e, t, n) {
    var i = 0;
    t && (i |= 4), t0(
      n,
      e,
      i,
      t
    );
  }
  var Zo = "_reactListening" + Math.random().toString(36).slice(2);
  function vd(e) {
    if (!e[Zo]) {
      e[Zo] = !0, Pp.forEach(function(n) {
        n !== "selectionchange" && (zC.has(n) || gd(n, !1, e), gd(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[Zo] || (t[Zo] = !0, gd("selectionchange", !1, t));
    }
  }
  function t0(e, t, n, i) {
    switch (G0(t)) {
      case 2:
        var o = wA;
        break;
      case 8:
        o = RA;
        break;
      default:
        o = Ld;
    }
    n = o.bind(
      null,
      t,
      n,
      e
    ), o = void 0, !Cc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (o = !0), i ? o !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: o
    }) : e.addEventListener(t, n, !0) : o !== void 0 ? e.addEventListener(t, n, {
      passive: o
    }) : e.addEventListener(t, n, !1);
  }
  function yd(e, t, n, i, o) {
    var c = i;
    if ((t & 1) === 0 && (t & 2) === 0 && i !== null)
      e: for (; ; ) {
        if (i === null) return;
        var m = i.tag;
        if (m === 3 || m === 4) {
          var E = i.stateNode.containerInfo;
          if (E === o) break;
          if (m === 4)
            for (m = i.return; m !== null; ) {
              var N = m.tag;
              if ((N === 3 || N === 4) && m.stateNode.containerInfo === o)
                return;
              m = m.return;
            }
          for (; E !== null; ) {
            if (m = dl(E), m === null) return;
            if (N = m.tag, N === 5 || N === 6 || N === 26 || N === 27) {
              i = c = m;
              continue e;
            }
            E = E.parentNode;
          }
        }
        i = i.return;
      }
    tg(function() {
      var H = c, k = Ec(n), I = [];
      e: {
        var U = Og.get(e);
        if (U !== void 0) {
          var Y = Xs, ie = e;
          switch (e) {
            case "keypress":
              if (ks(n) === 0) break e;
            case "keydown":
            case "keyup":
              Y = yT;
              break;
            case "focusin":
              ie = "focus", Y = Nc;
              break;
            case "focusout":
              ie = "blur", Y = Nc;
              break;
            case "beforeblur":
            case "afterblur":
              Y = Nc;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              Y = lg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              Y = rT;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              Y = TT;
              break;
            case Ag:
            case wg:
            case Rg:
              Y = uT;
              break;
            case Ng:
              Y = AT;
              break;
            case "scroll":
            case "scrollend":
              Y = lT;
              break;
            case "wheel":
              Y = RT;
              break;
            case "copy":
            case "cut":
            case "paste":
              Y = fT;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              Y = rg;
              break;
            case "submit":
              Y = xT;
              break;
            case "toggle":
            case "beforetoggle":
              Y = OT;
          }
          var ce = (t & 4) !== 0, Te = !ce && (e === "scroll" || e === "scrollend"), L = ce ? U !== null ? U + "Capture" : null : U;
          ce = [];
          for (var _ = H, V; _ !== null; ) {
            var Q = _;
            if (V = Q.stateNode, Q = Q.tag, Q !== 5 && Q !== 26 && Q !== 27 || V === null || L === null || (Q = yr(_, L), Q != null && ce.push(
              Ir(_, Q, V)
            )), Te) break;
            _ = _.return;
          }
          0 < ce.length && (U = new Y(
            U,
            ie,
            null,
            n,
            k
          ), I.push({ event: U, listeners: ce }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (Y = e === "mouseover" || e === "pointerover", U = e === "mouseout" || e === "pointerout", Y && n !== xc && (ie = n.relatedTarget || n.fromElement) && (dl(ie) || ie[Wl]))
            break e;
          (U || Y) && (ie = k.window === k ? k : (Y = k.ownerDocument) ? Y.defaultView || Y.parentWindow : window, U ? (Y = n.relatedTarget || n.toElement, U = H, Y = Y ? dl(Y) : null, Y !== null && (Te = f(Y), ce = Y.tag, Y !== Te || ce !== 5 && ce !== 27 && ce !== 6) && (Y = null)) : (U = null, Y = H), U !== Y && (ce = lg, Q = "onMouseLeave", L = "onMouseEnter", _ = "mouse", (e === "pointerout" || e === "pointerover") && (ce = rg, Q = "onPointerLeave", L = "onPointerEnter", _ = "pointer"), Te = U == null ? ie : vr(U), V = Y == null ? ie : vr(Y), ie = new ce(
            Q,
            _ + "leave",
            U,
            n,
            k
          ), ie.target = Te, ie.relatedTarget = V, Q = null, dl(k) === H && (ce = new ce(
            L,
            _ + "enter",
            Y,
            n,
            k
          ), ce.target = V, ce.relatedTarget = Te, Q = ce), Te = Q, ce = U && Y ? K(
            U,
            Y,
            UC
          ) : null, U !== null && n0(
            I,
            ie,
            U,
            ce,
            !1
          ), Y !== null && Te !== null && n0(
            I,
            Te,
            Y,
            ce,
            !0
          )));
        }
        e: {
          if (U = H ? vr(H) : window, Y = U.nodeName && U.nodeName.toLowerCase(), Y === "select" || Y === "input" && U.type === "file")
            var oe = mg;
          else if (dg(U))
            if (pg)
              oe = VT;
            else {
              oe = LT;
              var Oe = BT;
            }
          else
            Y = U.nodeName, !Y || Y.toLowerCase() !== "input" || U.type !== "checkbox" && U.type !== "radio" ? H && Sc(H.elementType) && (oe = mg) : oe = HT;
          if (oe && (oe = oe(e, H))) {
            hg(
              I,
              oe,
              n,
              k
            );
            break e;
          }
          Oe && Oe(e, U, H);
        }
        switch (Oe = H ? vr(H) : window, e) {
          case "focusin":
            (dg(Oe) || Oe.contentEditable === "true") && (oi = Oe, Uc = H, wr = null);
            break;
          case "focusout":
            wr = Uc = oi = null;
            break;
          case "mousedown":
            Bc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Bc = !1, Tg(I, n, k);
            break;
          case "selectionchange":
            if (YT) break;
          case "keydown":
          case "keyup":
            Tg(I, n, k);
        }
        var ge;
        if (Dc)
          e: {
            switch (e) {
              case "compositionstart":
                var Se = "onCompositionStart";
                break e;
              case "compositionend":
                Se = "onCompositionEnd";
                break e;
              case "compositionupdate":
                Se = "onCompositionUpdate";
                break e;
            }
            Se = void 0;
          }
        else
          si ? cg(e, n) && (Se = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (Se = "onCompositionStart");
        Se && (sg && n.locale !== "ko" && (si || Se !== "onCompositionStart" ? Se === "onCompositionEnd" && si && (ge = ng()) : (Ta = k, Ac = "value" in Ta ? Ta.value : Ta.textContent, si = !0)), Oe = $o(H, Se), 0 < Oe.length && (Se = new ig(
          Se,
          e,
          null,
          n,
          k
        ), I.push({ event: Se, listeners: Oe }), ge ? Se.data = ge : (ge = fg(n), ge !== null && (Se.data = ge)))), (ge = MT ? _T(e, n) : jT(e, n)) && (Se = $o(H, "onBeforeInput"), 0 < Se.length && (Oe = new ig(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          k
        ), I.push({
          event: Oe,
          listeners: Se
        }), Oe.data = ge)), MC(
          I,
          e,
          H,
          n,
          k
        );
      }
      e0(I, t);
    });
  }
  function Ir(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function $o(e, t) {
    for (var n = t + "Capture", i = []; e !== null; ) {
      var o = e, c = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || c === null || (o = yr(e, n), o != null && i.unshift(
        Ir(e, o, c)
      ), o = yr(e, t), o != null && i.push(
        Ir(e, o, c)
      )), e.tag === 3) return i;
      e = e.return;
    }
    return [];
  }
  function UC(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function n0(e, t, n, i, o) {
    for (var c = t._reactName, m = []; n !== null && n !== i; ) {
      var E = n, N = E.alternate, H = E.stateNode;
      if (E = E.tag, N !== null && N === i) break;
      E !== 5 && E !== 26 && E !== 27 || H === null || (N = H, o ? (H = yr(n, c), H != null && m.unshift(
        Ir(n, H, N)
      )) : o || (H = yr(n, c), H != null && m.push(
        Ir(n, H, N)
      ))), n = n.return;
    }
    m.length !== 0 && e.push({ event: t, listeners: m });
  }
  var BC = /\r\n?/g, LC = /\u0000|\uFFFD/g;
  function a0(e) {
    return (typeof e == "string" ? e : "" + e).replace(BC, `
`).replace(LC, "");
  }
  function l0(e, t) {
    return t = a0(t), a0(e) === t;
  }
  function Ye(e, t, n, i, o, c) {
    switch (n) {
      case "children":
        if (typeof i == "string")
          t === "body" || t === "textarea" && i === "" || li(e, i);
        else if (typeof i == "number" || typeof i == "bigint")
          t !== "body" && li(e, "" + i);
        else return;
        break;
      case "className":
        qs(e, "class", i);
        break;
      case "tabIndex":
        qs(e, "tabindex", i);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        qs(e, n, i);
        break;
      case "style":
        Wp(e, i, c);
        return;
      case "data":
        if (t !== "object") {
          qs(e, "data", i);
          break;
        }
      case "src":
      case "href":
        if (i === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (i == null || typeof i == "function" || typeof i == "symbol" || typeof i == "boolean") {
          e.removeAttribute(n);
          break;
        }
        i = Ys(i), e.setAttribute(n, i);
        break;
      case "action":
      case "formAction":
        if (typeof i == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (n === "formAction" ? (t !== "input" && Ye(e, t, "name", o.name, o, null), Ye(
            e,
            t,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Ye(
            e,
            t,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Ye(
            e,
            t,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Ye(e, t, "encType", o.encType, o, null), Ye(e, t, "method", o.method, o, null), Ye(e, t, "target", o.target, o, null)));
        if (i == null || typeof i == "symbol" || typeof i == "boolean") {
          e.removeAttribute(n);
          break;
        }
        i = Ys(i), e.setAttribute(n, i);
        break;
      case "onClick":
        i != null && (e.onclick = On);
        return;
      case "onScroll":
        i != null && Re("scroll", e);
        return;
      case "onScrollEnd":
        i != null && Re("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (i != null) {
          if (typeof i != "object" || !("__html" in i))
            throw Error(s(61));
          if (n = i.__html, n != null) {
            if (o.children != null) throw Error(s(60));
            c?.__html !== n && (e.innerHTML = n);
          }
        }
        break;
      case "multiple":
        e.multiple = i && typeof i != "function" && typeof i != "symbol";
        break;
      case "muted":
        e.muted = i && typeof i != "function" && typeof i != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (i == null || typeof i == "function" || typeof i == "boolean" || typeof i == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = Ys(i), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          n
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        i != null && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, i) : e.removeAttribute(n);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        i && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        i === !0 ? e.setAttribute(n, "") : i !== !1 && i != null && typeof i != "function" && typeof i != "symbol" ? e.setAttribute(n, i) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        i != null && typeof i != "function" && typeof i != "symbol" && !isNaN(i) && 1 <= i ? e.setAttribute(n, i) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        i == null || typeof i == "function" || typeof i == "symbol" || isNaN(i) ? e.removeAttribute(n) : e.setAttribute(n, i);
        break;
      case "popover":
        Re("beforetoggle", e), Re("toggle", e), Vs(e, "popover", i);
        break;
      case "xlinkActuate":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          i
        );
        break;
      case "xlinkArcrole":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          i
        );
        break;
      case "xlinkRole":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          i
        );
        break;
      case "xlinkShow":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          i
        );
        break;
      case "xlinkTitle":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          i
        );
        break;
      case "xlinkType":
        Zn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          i
        );
        break;
      case "xmlBase":
        Zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          i
        );
        break;
      case "xmlLang":
        Zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          i
        );
        break;
      case "xmlSpace":
        Zn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          i
        );
        break;
      case "is":
        Vs(e, "is", i);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = nT.get(n) || n, Vs(e, n, i);
        else return;
    }
    ze = !0;
  }
  function bd(e, t, n, i, o, c) {
    switch (n) {
      case "style":
        Wp(e, i, c);
        return;
      case "dangerouslySetInnerHTML":
        if (i != null) {
          if (typeof i != "object" || !("__html" in i))
            throw Error(s(61));
          if (n = i.__html, n != null) {
            if (o.children != null) throw Error(s(60));
            c?.__html !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof i == "string") li(e, i);
        else if (typeof i == "number" || typeof i == "bigint")
          li(e, "" + i);
        else return;
        break;
      case "onScroll":
        i != null && Re("scroll", e);
        return;
      case "onScrollEnd":
        i != null && Re("scrollend", e);
        return;
      case "onClick":
        i != null && (e.onclick = On);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!kp.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (o = n.endsWith("Capture"), c = n.slice(2, o ? n.length - 7 : void 0), t = e[jt] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(c, t, o), typeof i == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(c, i, o);
              break e;
            }
            ze = !0, n in e ? e[n] = i : i === !0 ? e.setAttribute(n, "") : Vs(e, n, i);
          }
        return;
    }
    ze = !0;
  }
  function Tt(e, t, n) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Re("error", e), Re("load", e);
        var i = !1, o = !1, c;
        for (c in n)
          if (n.hasOwnProperty(c)) {
            var m = n[c];
            if (m != null)
              switch (c) {
                case "src":
                  i = !0;
                  break;
                case "srcSet":
                  o = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(s(137, t));
                default:
                  Ye(e, t, c, m, n, null);
              }
          }
        o && Ye(e, t, "srcSet", n.srcSet, n, null), i && Ye(e, t, "src", n.src, n, null);
        return;
      case "input":
        Re("invalid", e);
        var E = c = m = o = null, N = null, H = null;
        for (i in n)
          if (n.hasOwnProperty(i)) {
            var k = n[i];
            if (k != null)
              switch (i) {
                case "name":
                  o = k;
                  break;
                case "type":
                  m = k;
                  break;
                case "checked":
                  N = k;
                  break;
                case "defaultChecked":
                  H = k;
                  break;
                case "value":
                  c = k;
                  break;
                case "defaultValue":
                  E = k;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (k != null)
                    throw Error(s(137, t));
                  break;
                default:
                  Ye(e, t, i, k, n, null);
              }
          }
        Fp(
          e,
          c,
          E,
          N,
          H,
          m,
          o,
          !1
        );
        return;
      case "select":
        Re("invalid", e), i = m = c = null;
        for (o in n)
          if (n.hasOwnProperty(o) && (E = n[o], E != null))
            switch (o) {
              case "value":
                c = E;
                break;
              case "defaultValue":
                m = E;
                break;
              case "multiple":
                i = E;
              default:
                Ye(e, t, o, E, n, null);
            }
        t = c, n = m, e.multiple = !!i, t != null ? ai(e, !!i, t, !1) : n != null && ai(e, !!i, n, !0);
        return;
      case "textarea":
        Re("invalid", e), c = o = i = null;
        for (m in n)
          if (n.hasOwnProperty(m) && (E = n[m], E != null))
            switch (m) {
              case "value":
                i = E;
                break;
              case "defaultValue":
                o = E;
                break;
              case "children":
                c = E;
                break;
              case "dangerouslySetInnerHTML":
                if (E != null) throw Error(s(91));
                break;
              default:
                Ye(e, t, m, E, n, null);
            }
        Ip(e, i, o, c);
        return;
      case "option":
        for (N in n)
          if (n.hasOwnProperty(N) && (i = n[N], i != null))
            switch (N) {
              case "selected":
                e.selected = i && typeof i != "function" && typeof i != "symbol";
                break;
              default:
                Ye(e, t, N, i, n, null);
            }
        return;
      case "dialog":
        Re("beforetoggle", e), Re("toggle", e), Re("cancel", e), Re("close", e);
        break;
      case "iframe":
      case "object":
        Re("load", e);
        break;
      case "video":
      case "audio":
        for (i = 0; i < Qr.length; i++)
          Re(Qr[i], e);
        break;
      case "image":
        Re("error", e), Re("load", e);
        break;
      case "details":
        Re("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Re("error", e), Re("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (H in n)
          if (n.hasOwnProperty(H) && (i = n[H], i != null))
            switch (H) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(s(137, t));
              default:
                Ye(e, t, H, i, n, null);
            }
        return;
      default:
        if (Sc(t)) {
          for (k in n)
            n.hasOwnProperty(k) && (i = n[k], i !== void 0 && bd(
              e,
              t,
              k,
              i,
              n,
              void 0
            ));
          return;
        }
    }
    for (E in n)
      n.hasOwnProperty(E) && (i = n[E], i != null && Ye(e, t, E, i, n, null));
  }
  var HC = {};
  function VC(e, t, n, i) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var o = null, c = null, m = null, E = null, N = null, H = null, k = null;
        for (Y in n) {
          var I = n[Y];
          if (n.hasOwnProperty(Y) && I != null)
            switch (Y) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                N = I;
              default:
                i.hasOwnProperty(Y) || Ye(e, t, Y, null, i, I);
            }
        }
        for (var U in i) {
          var Y = i[U];
          if (I = n[U], i.hasOwnProperty(U) && (Y != null || I != null))
            switch (U) {
              case "type":
                Y !== I && (ze = !0), c = Y;
                break;
              case "name":
                Y !== I && (ze = !0), o = Y;
                break;
              case "checked":
                Y !== I && (ze = !0), H = Y;
                break;
              case "defaultChecked":
                Y !== I && (ze = !0), k = Y;
                break;
              case "value":
                Y !== I && (ze = !0), m = Y;
                break;
              case "defaultValue":
                Y !== I && (ze = !0), E = Y;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (Y != null)
                  throw Error(s(137, t));
                break;
              default:
                Y !== I && Ye(
                  e,
                  t,
                  U,
                  Y,
                  i,
                  I
                );
            }
        }
        yc(
          e,
          m,
          E,
          N,
          H,
          k,
          c,
          o
        );
        return;
      case "select":
        Y = m = E = U = null;
        for (c in n)
          if (N = n[c], n.hasOwnProperty(c) && N != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                Y = N;
              default:
                i.hasOwnProperty(c) || Ye(
                  e,
                  t,
                  c,
                  null,
                  i,
                  N
                );
            }
        for (o in i)
          if (c = i[o], N = n[o], i.hasOwnProperty(o) && (c != null || N != null))
            switch (o) {
              case "value":
                c !== N && (ze = !0), U = c;
                break;
              case "defaultValue":
                c !== N && (ze = !0), E = c;
                break;
              case "multiple":
                c !== N && (ze = !0), m = c;
              default:
                c !== N && Ye(
                  e,
                  t,
                  o,
                  c,
                  i,
                  N
                );
            }
        t = E, n = m, i = Y, U != null ? ai(e, !!n, U, !1) : !!i != !!n && (t != null ? ai(e, !!n, t, !0) : ai(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        Y = U = null;
        for (E in n)
          if (o = n[E], n.hasOwnProperty(E) && o != null && !i.hasOwnProperty(E))
            switch (E) {
              case "value":
                break;
              case "children":
                break;
              default:
                Ye(e, t, E, null, i, o);
            }
        for (m in i)
          if (o = i[m], c = n[m], i.hasOwnProperty(m) && (o != null || c != null))
            switch (m) {
              case "value":
                o !== c && (ze = !0), U = o;
                break;
              case "defaultValue":
                o !== c && (ze = !0), Y = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(s(91));
                break;
              default:
                o !== c && Ye(e, t, m, o, i, c);
            }
        Qp(e, U, Y);
        return;
      case "option":
        for (var ie in n)
          if (U = n[ie], n.hasOwnProperty(ie) && U != null && !i.hasOwnProperty(ie))
            switch (ie) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Ye(
                  e,
                  t,
                  ie,
                  null,
                  i,
                  U
                );
            }
        for (N in i)
          if (U = i[N], Y = n[N], i.hasOwnProperty(N) && U !== Y && (U != null || Y != null))
            switch (N) {
              case "selected":
                U !== Y && (ze = !0), e.selected = U && typeof U != "function" && typeof U != "symbol";
                break;
              default:
                Ye(
                  e,
                  t,
                  N,
                  U,
                  i,
                  Y
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var ce in n)
          U = n[ce], n.hasOwnProperty(ce) && U != null && !i.hasOwnProperty(ce) && Ye(e, t, ce, null, i, U);
        for (H in i)
          if (U = i[H], Y = n[H], i.hasOwnProperty(H) && U !== Y && (U != null || Y != null))
            switch (H) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (U != null)
                  throw Error(s(137, t));
                break;
              default:
                Ye(
                  e,
                  t,
                  H,
                  U,
                  i,
                  Y
                );
            }
        return;
      default:
        if (Sc(t)) {
          for (var Te in n)
            U = n[Te], n.hasOwnProperty(Te) && U !== void 0 && !i.hasOwnProperty(Te) && bd(
              e,
              t,
              Te,
              void 0,
              i,
              U
            );
          for (k in i)
            U = i[k], Y = n[k], !i.hasOwnProperty(k) || U === Y || U === void 0 && Y === void 0 || bd(
              e,
              t,
              k,
              U,
              i,
              Y
            );
          return;
        }
    }
    for (var L in n)
      U = n[L], n.hasOwnProperty(L) && U != null && !i.hasOwnProperty(L) && Ye(e, t, L, null, i, U);
    for (I in i)
      U = i[I], Y = n[I], !i.hasOwnProperty(I) || U === Y || U == null && Y == null || Ye(e, t, I, U, i, Y);
  }
  function i0(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function qC() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), i = 0; i < n.length; i++) {
        var o = n[i], c = o.transferSize, m = o.initiatorType, E = o.duration;
        if (c && E && i0(m)) {
          for (m = 0, E = o.responseEnd, i += 1; i < n.length; i++) {
            var N = n[i], H = N.startTime;
            if (H > E) break;
            var k = N.transferSize, I = N.initiatorType;
            k && i0(I) && (N = N.responseEnd, m += k * (N < E ? 1 : (E - H) / (N - H)));
          }
          if (--i, t += 8 * (c + m) / (o.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Sd = null, xd = null;
  function Jr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function r0(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function s0(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function o0(e, t, n, i) {
    return n = Jr(
      n
    ).createElement(e), n[yt] = i, n[jt] = t, Tt(n, e, t), ht(n), n;
  }
  function Ed(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Td = null;
  function YC() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Td ? !1 : (Td = e, !0) : (Td = null, !1);
  }
  var Cd = typeof setTimeout == "function" ? setTimeout : void 0, PC = typeof clearTimeout == "function" ? clearTimeout : void 0, u0 = typeof Promise == "function" ? Promise : void 0, c0 = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Cd, kC = typeof queueMicrotask == "function" ? queueMicrotask : typeof u0 < "u" ? function(e) {
    return u0.resolve(null).then(e).catch(GC);
  } : Cd;
  function GC(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function ka(e) {
    return e === "head";
  }
  function f0(e, t) {
    var n = t, i = 0;
    do {
      var o = n.nextSibling;
      if (e.removeChild(n), o && o.nodeType === 8)
        if (n = o.data, n === "/$" || n === "/&") {
          if (i === 0) {
            e.removeChild(o), Yi(t);
            return;
          }
          i--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          i++;
        else if (n === "html")
          _d(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, _d(n);
          for (var c = n.firstChild; c; ) {
            var m = c.nextSibling, E = c.nodeName;
            c[gr] || E === "SCRIPT" || E === "STYLE" || E === "LINK" && c.rel.toLowerCase() === "stylesheet" || n.removeChild(c), c = m;
          }
        } else
          n === "body" && _d(e.ownerDocument.body);
      n = o;
    } while (n);
    Yi(t);
  }
  function d0(e, t) {
    var n = e;
    e = 0;
    do {
      var i = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), i && i.nodeType === 8)
        if (n = i.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = i;
    } while (n);
  }
  function h0(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var i = 1;
      else
        for (var o = i = 0; o < t.length; o++) {
          var c = t[o];
          0 < c.width && 0 < c.height && i++;
        }
      i === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function m0(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function XC(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function Ad(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return XC(t, n, e);
  }
  function KC(e) {
    return e.documentElement.clientHeight;
  }
  function ZC(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function $C(e, t, n, i, o, c, m, E, N) {
    var H = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var k = H.startViewTransition({
        update: function() {
          var U = H.defaultView, Y = U.navigation && U.navigation.transition, ie = H.fonts.status;
          i();
          var ce = [];
          if (ie === "loaded" && (KC(H), H.fonts.status === "loading" && ce.push(H.fonts.ready)), ie = ce.length, e !== null)
            for (var Te = e.suspenseyImages, L = 0, _ = 0; _ < Te.length; _++) {
              var V = Te[_];
              if (!V.complete) {
                var Q = V.getBoundingClientRect();
                if (0 < Q.bottom && 0 < Q.right && Q.top < U.innerHeight && Q.left < U.innerWidth) {
                  if (L += U0(V), L > Io) {
                    ce.length = ie;
                    break;
                  }
                  V = new Promise(
                    ZC.bind(V)
                  ), ce.push(V);
                }
              }
            }
          if (0 < ce.length)
            return U = Promise.race([
              Promise.all(ce),
              new Promise(function(oe) {
                return setTimeout(oe, 500);
              })
            ]).then(o, o), (Y ? Promise.allSettled([Y.finished, U]) : U).then(c, c);
          if (o(), Y)
            return Y.finished.then(
              c,
              c
            );
          c();
        },
        types: n
      });
      H.__reactViewTransition = k;
      var I = [];
      return k.ready.then(
        function() {
          for (var U = H.documentElement.getAnimations({
            subtree: !0
          }), Y = 0; Y < U.length; Y++) {
            var ie = U[Y], ce = ie.effect, Te = ce.pseudoElement;
            if (Te != null && Te.startsWith("::view-transition")) {
              I.push(ie), ie = ce.getKeyframes();
              for (var L = Te = void 0, _ = !0, V = 0; V < ie.length; V++) {
                var Q = ie[V], oe = Q.width;
                if (Te === void 0) Te = oe;
                else if (Te !== oe) {
                  _ = !1;
                  break;
                }
                if (oe = Q.height, L === void 0) L = oe;
                else if (L !== oe) {
                  _ = !1;
                  break;
                }
                delete Q.width, delete Q.height, Q.transform === "none" && delete Q.transform;
              }
              _ && Te !== void 0 && L !== void 0 && (ce.setKeyframes(ie), _ = getComputedStyle(
                ce.target,
                ce.pseudoElement
              ), _.width !== Te || _.height !== L) && (_ = ie[0], _.width = Te, _.height = L, _ = ie[ie.length - 1], _.width = Te, _.height = L, ce.setKeyframes(ie));
            }
          }
          m();
        },
        function(U) {
          H.__reactViewTransition === k && (H.__reactViewTransition = null);
          try {
            if (typeof U == "object" && U !== null)
              switch (U.name) {
                case "InvalidStateError":
                  (U.message === "View transition was skipped because document visibility state is hidden." || U.message === "Skipping view transition because document visibility state has become hidden." || U.message === "Skipping view transition because viewport size changed." || U.message === "Transition was aborted because of invalid state") && (U = null);
              }
            U !== null && N(U);
          } finally {
            i(), o(), m();
          }
        }
      ), k.finished.finally(function() {
        for (var U = 0; U < I.length; U++)
          I[U].cancel();
        H.__reactViewTransition === k && (H.__reactViewTransition = null), E();
      }), k;
    } catch {
      return i(), o(), m(), null;
    }
  }
  function jl(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  jl.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : z({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, jl.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), i = [], o = 0; o < n.length; o++) {
      var c = n[o].effect;
      c !== null && c.target === e && c.pseudoElement === t && i.push(n[o]);
    }
    return i;
  }, jl.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function p0(e) {
    return {
      name: e,
      group: new jl("group", e),
      imagePair: new jl("image-pair", e),
      old: new jl("old", e),
      new: new jl("new", e)
    };
  }
  function tn(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  tn.prototype.addEventListener = function(e, t, n) {
    var i = null, o = null;
    if (!(n != null && typeof n != "boolean" && (i = n.signal || null, i !== null && i.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (v0(c, e, t, n) === -1) {
        var m = this, E = t;
        n != null && typeof n != "boolean" && n.once === !0 && (E = function(N) {
          m.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, N) : t.handleEvent(N);
        }), i !== null && (o = m.removeEventListener.bind(
          m,
          e,
          t,
          n
        ), i.addEventListener("abort", o, { once: !0 }), o = i.removeEventListener.bind(i, "abort", o)), i = Ui(n), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: E,
          cleanup: o
        }), p(
          this._fragmentFiber.child,
          !1,
          FC,
          e,
          E,
          i
        );
      }
      this._eventListeners = c;
    }
  };
  function FC(e, t, n, i) {
    return C(e).addEventListener(
      t,
      n,
      i
    ), !1;
  }
  tn.prototype.removeEventListener = function(e, t, n) {
    var i = this._eventListeners;
    if (i !== null && (t = v0(
      i,
      e,
      t,
      n
    ), t !== -1)) {
      var o = i[t];
      n = o.attachedListener;
      var c = o.cleanup;
      o = Ui(o.optionsOrUseCapture), p(
        this._fragmentFiber.child,
        !1,
        QC,
        e,
        n,
        o
      ), i.splice(t, 1), c !== null && c();
    }
  };
  function QC(e, t, n, i) {
    return C(e).removeEventListener(
      t,
      n,
      i
    ), !1;
  }
  function Ui(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function g0(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function v0(e, t, n, i) {
    if (e.length === 0) return -1;
    i = g0(i);
    for (var o = 0; o < e.length; o++) {
      var c = e[o];
      if (c.type === t && c.listener === n && g0(c.optionsOrUseCapture) === i)
        return o;
    }
    return -1;
  }
  tn.prototype.dispatchEvent = function(e) {
    var t = x(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = C(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var i = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var o = 0; o < n.length; o++) {
          var c = n[o];
          i.addEventListener(
            c.type,
            c.attachedListener,
            Ui(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(i), e = i.dispatchEvent(e), n)
        for (o = 0; o < n.length; o++)
          c = n[o], i.removeEventListener(
            c.type,
            c.attachedListener,
            Ui(c.optionsOrUseCapture)
          );
      return t.removeChild(i), e;
    }
    return t.dispatchEvent(e);
  }, tn.prototype.focus = function(e) {
    p(
      this._fragmentFiber.child,
      !0,
      y0,
      e,
      void 0,
      void 0
    );
  };
  function y0(e, t) {
    return e.tag === 6 ? !1 : (e = C(e), oA(e, t));
  }
  tn.prototype.focusLast = function(e) {
    var t = [];
    p(
      this._fragmentFiber.child,
      !0,
      wd,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !y0(t[n], e); n--) ;
  };
  function wd(e, t) {
    return t.push(e), !1;
  }
  tn.prototype.blur = function() {
    var e = x(
      this._fragmentFiber
    );
    e !== null && (e = C(e), e = Jr(e).activeElement, e !== null && p(
      this._fragmentFiber.child,
      !1,
      IC,
      e,
      void 0,
      void 0
    ));
  };
  function IC(e, t) {
    return e.tag === 6 ? !1 : (e = C(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  tn.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(
      this._fragmentFiber.child,
      !1,
      JC,
      e,
      void 0,
      void 0
    );
  };
  function JC(e, t) {
    return e.tag === 6 || (e = C(e), t.observe(e)), !1;
  }
  tn.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), p(
        this._fragmentFiber.child,
        !1,
        WC,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < Cn.length; n++) {
        var i = Cn[n];
        i.fragmentInstance === this && i.observer === e ? e.unobserve(i.instance) : Cn[t++] = i;
      }
      Cn.length = t;
    }
  };
  function WC(e, t) {
    return e.tag === 6 || (e = C(e), t.unobserve(e)), !1;
  }
  var Cn = [], Rd = !1;
  function eA(e, t, n) {
    Cn.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), Rd || (Rd = !0, uA(function() {
      Rd = !1;
      var i = Cn;
      Cn = [];
      for (var o = 0; o < i.length; o++) {
        var c = i[o];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  tn.prototype.getClientRects = function() {
    var e = [];
    return p(
      this._fragmentFiber.child,
      !1,
      tA,
      e,
      void 0,
      void 0
    ), e;
  };
  function tA(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = C(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  tn.prototype.getRootNode = function(e) {
    var t = x(
      this._fragmentFiber
    );
    return t === null ? this : C(t).getRootNode(e);
  }, tn.prototype.compareDocumentPosition = function(e) {
    var t = x(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    p(
      this._fragmentFiber.child,
      !1,
      wd,
      n,
      void 0,
      void 0
    );
    var i = C(t);
    if (n.length === 0) {
      if (n = i, T(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (n = t);
      }
      t = this._fragmentFiber;
      var o = i = n.compareDocumentPosition(e);
      return n === e ? o = Node.DOCUMENT_POSITION_CONTAINS : i & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = w(t)[1], n === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (e = C(n).compareDocumentPosition(
        e
      ), o = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = C(n[0]), o = C(n[n.length - 1]);
    var c = T(this._fragmentFiber) ? t.parentElement : i;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    i = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var m = t.compareDocumentPosition(e), E = o.compareDocumentPosition(e), N = m & Node.DOCUMENT_POSITION_CONTAINED_BY || E & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return E = i && c && m & Node.DOCUMENT_POSITION_FOLLOWING && E & Node.DOCUMENT_POSITION_PRECEDING, t = i && t === e || c && o === e || N || E ? Node.DOCUMENT_POSITION_CONTAINED_BY : !i && t === e || !c && o === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : m, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || nA(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function nA(e, t, n, i, o) {
    var c = dl(o);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!c)
        e: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === t || c.alternate === t)) {
              n = !0;
              break e;
            }
            c = c.return;
          }
          n = !1;
        }
      return n;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = o.ownerDocument, o === c || o === c.documentElement || o === c.body;
      e: {
        for (c = t, t = x(t); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== t && c.alternate !== t)) {
            c = !0;
            break e;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === n) && (t = K(
      n,
      c,
      P
    ), t === null ? t = !1 : (p(
      t,
      !0,
      M,
      c,
      n
    ), c = D, D = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === i) && (t = K(
      i,
      c,
      P
    ), t === null ? t = !1 : (p(
      t,
      !0,
      j,
      c,
      i
    ), c = D, O = D = null, t = c !== null)), t) : !1;
  }
  function b0(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  tn.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(s(566));
    var t = [];
    p(
      this._fragmentFiber.child,
      !1,
      wd,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var i = w(
        this._fragmentFiber
      );
      if (i = n ? i[1] || i[0] || x(this._fragmentFiber) : i[0] || i[1], i === null) return;
      if (i.tag === 6) {
        e = C(i), b0(e, n);
        return;
      }
      if (i = C(i), i.nodeType !== 9) {
        if (i.nodeType === 11) {
          n = "host" in i ? i.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        i.scrollIntoView(e);
      }
    }
    for (i = n ? t.length - 1 : 0; i !== (n ? -1 : t.length); ) {
      var o = t[i];
      o.tag === 6 ? (o = C(o), b0(o, n)) : C(o).scrollIntoView(e), i += n ? -1 : 1;
    }
  };
  function aA(e, t) {
    return e = C(e), S0(e, t), !1;
  }
  function S0(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function x0(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var o = n[i];
        e.addEventListener(
          o.type,
          o.attachedListener,
          Ui(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(c) {
      for (var m = 0, E = 0; E < Cn.length; E++) {
        var N = Cn[E];
        (N.fragmentInstance !== t || N.observer !== c || N.instance !== e) && (Cn[m++] = N);
      }
      Cn.length = m, c.observe(e);
    }), S0(e, t));
  }
  function lA(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var i = 0; i < n.length; i++) {
        var o = n[i];
        e.removeEventListener(
          o.type,
          o.attachedListener,
          Ui(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(c) {
      typeof c.rootMargin == "string" ? eA(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function Nd(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Nd(n), Hs(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(n);
    }
  }
  function iA(e, t, n, i) {
    for (; e.nodeType === 1; ) {
      var o = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!i && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (i) {
        if (!e[gr])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (c !== o.rel || e.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || e.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (o.src == null ? null : o.src) || e.getAttribute("type") !== (o.type == null ? null : o.type) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = hn(e.nextSibling), e === null) break;
    }
    return null;
  }
  function rA(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = hn(e.nextSibling), e === null)) return null;
    return e;
  }
  function E0(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = hn(e.nextSibling), e === null)) return null;
    return e;
  }
  function Od(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Dd(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function sA(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var i = function() {
        t(), n.removeEventListener("DOMContentLoaded", i);
      };
      n.addEventListener("DOMContentLoaded", i), e._reactRetry = i;
    }
  }
  function hn(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var Md = null;
  function T0(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return hn(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function C0(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (t === 0) return e;
          t--;
        } else n !== "/$" && n !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function oA(e, t) {
    function n() {
      i = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var i = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return i;
  }
  function uA(e) {
    c0(function() {
      c0(function(t) {
        return e(t);
      });
    });
  }
  function A0(e, t, n) {
    switch (t = Jr(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(s(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(s(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(s(454));
        return e;
      default:
        throw Error(s(451));
    }
  }
  function w0(e, t, n) {
    for (var i in n) {
      var o = n[i];
      n.hasOwnProperty(i) && o != null && Ye(e, t, i, null, HC, o);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === On && (e.onclick = null), Hs(e);
  }
  function _d(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Hs(e);
  }
  var mn = /* @__PURE__ */ new Map(), R0 = /* @__PURE__ */ new Set();
  function Wr(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var ra = pe.d;
  pe.d = {
    f: cA,
    r: fA,
    D: dA,
    C: hA,
    L: mA,
    m: pA,
    X: vA,
    S: gA,
    M: yA
  };
  function cA() {
    var e = ra.f(), t = Po();
    return e || t;
  }
  function fA(e) {
    var t = ei(e);
    t !== null && t.tag === 5 && t.type === "form" ? Ov(t) : ra.r(e);
  }
  var Bi = typeof document > "u" ? null : document;
  function N0(e, t, n) {
    var i = Bi;
    if (i && typeof t == "string" && t) {
      var o = rn(t);
      o = 'link[rel="' + e + '"][href="' + o + '"]', typeof n == "string" && (o += '[crossorigin="' + n + '"]'), R0.has(o) || (R0.add(o), e = { rel: e, crossOrigin: n, href: t }, i.querySelector(o) === null && (t = i.createElement("link"), Tt(t, "link", e), ht(t), i.head.appendChild(t)));
    }
  }
  function dA(e) {
    ra.D(e), N0("dns-prefetch", e, null);
  }
  function hA(e, t) {
    ra.C(e, t), N0("preconnect", e, t);
  }
  function mA(e, t, n) {
    ra.L(e, t, n);
    var i = Bi;
    if (i && e && t) {
      var o = 'link[rel="preload"][as="' + rn(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (o += '[imagesrcset="' + rn(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (o += '[imagesizes="' + rn(
        n.imageSizes
      ) + '"]')) : o += '[href="' + rn(e) + '"]';
      var c = o;
      switch (t) {
        case "style":
          c = Li(e);
          break;
        case "script":
          c = Hi(e);
      }
      if (!(mn.has(c) || (e = z(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), mn.set(c, e), i.querySelector(o) !== null || t === "style" && i.querySelector(es(c)) || t === "script" && i.querySelector(ts(c))))) {
        var m = i.createElement("link");
        Tt(m, "link", e), t === "style" && (m[Ls] = !0, m.onload = m.onerror = function() {
          Yp(m);
        }), ht(m), i.head.appendChild(m);
      }
    }
  }
  function pA(e, t) {
    ra.m(e, t);
    var n = Bi;
    if (n && e) {
      var i = t && typeof t.as == "string" ? t.as : "script", o = 'link[rel="modulepreload"][as="' + rn(i) + '"][href="' + rn(e) + '"]', c = o;
      switch (i) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Hi(e);
      }
      if (!mn.has(c) && (e = z({ rel: "modulepreload", href: e }, t), mn.set(c, e), n.querySelector(o) === null)) {
        switch (i) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(ts(c)))
              return;
        }
        i = n.createElement("link"), Tt(i, "link", e), ht(i), n.head.appendChild(i);
      }
    }
  }
  function gA(e, t, n) {
    ra.S(e, t, n);
    var i = Bi;
    if (i && e) {
      var o = ti(i).hoistableStyles, c = Li(e);
      t = t || "default";
      var m = o.get(c);
      if (!m) {
        var E = { loading: 0, preload: null };
        if (m = i.querySelector(
          es(c)
        ))
          E.loading = 5;
        else {
          e = z(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = mn.get(c)) && jd(e, n);
          var N = m = i.createElement("link");
          ht(N), Tt(N, "link", e), N._p = new Promise(function(H, k) {
            N.onload = H, N.onerror = k;
          }), N.addEventListener("load", function() {
            E.loading |= 1;
          }), N.addEventListener("error", function() {
            E.loading |= 2;
          }), E.loading |= 4, Fo(m, t, i);
        }
        m = {
          type: "stylesheet",
          instance: m,
          count: 1,
          state: E
        }, o.set(c, m);
      }
    }
  }
  function vA(e, t) {
    ra.X(e, t);
    var n = Bi;
    if (n && e) {
      var i = ti(n).hoistableScripts, o = Hi(e), c = i.get(o);
      c || (c = n.querySelector(ts(o)), c || (e = z({ src: e, async: !0 }, t), (t = mn.get(o)) && zd(e, t), c = n.createElement("script"), ht(c), Tt(c, "link", e), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, i.set(o, c));
    }
  }
  function yA(e, t) {
    ra.M(e, t);
    var n = Bi;
    if (n && e) {
      var i = ti(n).hoistableScripts, o = Hi(e), c = i.get(o);
      c || (c = n.querySelector(ts(o)), c || (e = z({ src: e, async: !0, type: "module" }, t), (t = mn.get(o)) && zd(e, t), c = n.createElement("script"), ht(c), Tt(c, "link", e), n.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, i.set(o, c));
    }
  }
  function O0(e, t, n, i) {
    var o = (o = Rn.current) ? Wr(o) : null;
    if (!o) throw Error(s(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Li(n.href), t = ti(
          o
        ).hoistableStyles, i = t.get(n), i || (i = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, i)), i) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = Li(n.href);
          var c = ti(
            o
          ).hoistableStyles, m = c.get(e);
          if (m || (o = o.ownerDocument || o, m = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, m), (c = o.querySelector(
            es(e)
          )) ? c._p || (m.instance = c, m.state.loading = 5) : (c = mn.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, mn.set(e, c)), bA(
            o,
            e,
            c,
            m.state
          ))), t && i === null)
            throw Error(s(528, ""));
          return m;
        }
        if (t && i !== null)
          throw Error(s(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Hi(n), t = ti(
          o
        ).hoistableScripts, i = t.get(n), i || (i = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, i)), i) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(s(444, e));
    }
  }
  function Li(e) {
    return 'href="' + rn(e) + '"';
  }
  function es(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function D0(e) {
    return z({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function bA(e, t, n, i) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Ls] !== !0) {
        i.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Ls] = !0, t.onload = t.onerror = Yp.bind(null, t), Tt(t, "link", n), ht(t), e.head.appendChild(t);
    i.preload = t, t.addEventListener("load", function() {
      return i.loading |= 1;
    }), t.addEventListener("error", function() {
      return i.loading |= 2;
    });
  }
  function Hi(e) {
    return '[src="' + rn(e) + '"]';
  }
  function ts(e) {
    return "script[async]" + e;
  }
  function M0(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var i = e.querySelector(
            'style[data-href~="' + rn(n.href) + '"]'
          );
          if (i)
            return t.instance = i, ht(i), i;
          var o = z({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return i = (e.ownerDocument || e).createElement(
            "style"
          ), ht(i), Tt(i, "style", o), Fo(i, n.precedence, e), t.instance = i;
        case "stylesheet":
          o = Li(n.href);
          var c = e.querySelector(
            es(o)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, ht(c), c;
          i = D0(n), (o = mn.get(o)) && jd(i, o), c = (e.ownerDocument || e).createElement("link"), ht(c);
          var m = c;
          return m._p = new Promise(function(E, N) {
            m.onload = E, m.onerror = N;
          }), Tt(c, "link", i), t.state.loading |= 4, Fo(c, n.precedence, e), t.instance = c;
        case "script":
          return c = Hi(n.src), (o = e.querySelector(
            ts(c)
          )) ? (t.instance = o, ht(o), o) : (i = n, (o = mn.get(c)) && (i = z({}, n), zd(i, o)), e = e.ownerDocument || e, o = e.createElement("script"), ht(o), Tt(o, "link", i), e.head.appendChild(o), t.instance = o);
        case "void":
          return null;
        default:
          throw Error(s(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (i = t.instance, t.state.loading |= 4, Fo(i, n.precedence, e));
    return t.instance;
  }
  function Fo(e, t, n) {
    for (var i = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = i.length ? i[i.length - 1] : null, c = o, m = 0; m < i.length; m++) {
      var E = i[m];
      if (E.dataset.precedence === t) c = E;
      else if (c !== o) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function jd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function zd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var Qo = null;
  function _0(e, t, n) {
    if (Qo === null) {
      var i = /* @__PURE__ */ new Map(), o = Qo = /* @__PURE__ */ new Map();
      o.set(n, i);
    } else
      o = Qo, i = o.get(n), i || (i = /* @__PURE__ */ new Map(), o.set(n, i));
    if (i.has(e)) return i;
    for (i.set(e, null), n = n.getElementsByTagName(e), o = 0; o < n.length; o++) {
      var c = n[o];
      if (!(c[gr] || c[yt] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var m = c.getAttribute(t) || "";
        m = e + m;
        var E = i.get(m);
        E ? E.push(c) : i.set(m, [c]);
      }
    }
    return i;
  }
  function Ud(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function SA(e, t, n) {
    if (n === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function j0(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function z0(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function U0(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function B0(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += U0(t), e.suspenseyImages.push(t)), e = TA.bind(e), t.decode().then(e, e));
  }
  function xA(e, t, n, i) {
    if (n.type === "stylesheet" && (typeof i.media != "string" || matchMedia(i.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var o = Li(i.href), c = t.querySelector(
          es(o)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = ns.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = c, ht(c);
          return;
        }
        c = t.ownerDocument || t, i = D0(i), (o = mn.get(o)) && jd(i, o), c = c.createElement("link"), ht(c);
        var m = c;
        m._p = new Promise(function(E, N) {
          m.onload = E, m.onerror = N;
        }), Tt(c, "link", i), n.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = ns.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var Io = 0;
  function EA(e, t) {
    return e.stylesheets && e.count === 0 && Wo(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var i = setTimeout(function() {
        if (e.stylesheets && Wo(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Io === 0 && (Io = 62500 * qC());
      var o = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Wo(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > Io ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(i), clearTimeout(o);
      };
    } : null;
  }
  function L0(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Wo(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function ns() {
    this.count--, L0(this);
  }
  function TA() {
    this.imgCount--, L0(this);
  }
  var Jo = null;
  function Wo(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Jo = /* @__PURE__ */ new Map(), t.forEach(CA, e), Jo = null, ns.call(e));
  }
  function CA(e, t) {
    if (!(t.state.loading & 4)) {
      var n = Jo.get(e);
      if (n) var i = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), Jo.set(e, n);
        for (var o = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < o.length; c++) {
          var m = o[c];
          (m.nodeName === "LINK" || m.getAttribute("media") !== "not all") && (n.set(m.dataset.precedence, m), i = m);
        }
        i && n.set(null, i);
      }
      o = t.instance, m = o.getAttribute("data-precedence"), c = n.get(m) || i, c === i && n.set(null, o), n.set(m, o), this.count++, i = ns.bind(this), o.addEventListener("load", i), o.addEventListener("error", i), c ? c.parentNode.insertBefore(o, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(o, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Vi = {
    $$typeof: ae,
    Provider: null,
    Consumer: null,
    _currentValue: Ge,
    _currentValue2: Ge,
    _threadCount: 0
  };
  function AA(e, t, n, i, o, c, m, E, N) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = mc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = mc(0), this.hiddenUpdates = mc(null), this.identifierPrefix = i, this.onUncaughtError = o, this.onCaughtError = c, this.onRecoverableError = m, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = N, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function H0(e, t, n, i, o, c, m, E, N, H, k, I) {
    return e = new AA(
      e,
      t,
      n,
      m,
      N,
      H,
      k,
      I,
      E
    ), t = 1, c === !0 && (t |= 24), c = zt(3, null, null, t), e.current = c, c.stateNode = e, t = Fc(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: i,
      isDehydrated: n,
      cache: t
    }, Wc(c), e;
  }
  function V0(e) {
    return e ? (e = fi, e) : fi;
  }
  function q0(e, t, n, i, o, c) {
    o = V0(o), i.context === null ? i.context = o : i.pendingContext = o, i = Ma(t), i.payload = { element: n }, c = c === void 0 ? null : c, c !== null && (i.callback = c), n = _a(e, i, t), n !== null && (Ht(n, e, t), jr(n, e, t));
  }
  function Y0(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function Bd(e, t) {
    Y0(e, t), (e = e.alternate) && Y0(e, t);
  }
  function P0(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = gl(e, 67108864);
      t !== null && Ht(t, e, 67108864), Bd(e, 67108864);
    }
  }
  function k0(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = en();
      t = pc(t);
      var n = gl(e, t);
      n !== null && Ht(n, e, t), Bd(e, t);
    }
  }
  var qi = !0;
  function wA(e, t, n, i) {
    var o = re.T;
    re.T = null;
    var c = pe.p;
    try {
      pe.p = 2, Ld(e, t, n, i);
    } finally {
      pe.p = c, re.T = o;
    }
  }
  function RA(e, t, n, i) {
    var o = re.T;
    re.T = null;
    var c = pe.p;
    try {
      pe.p = 8, Ld(e, t, n, i);
    } finally {
      pe.p = c, re.T = o;
    }
  }
  function Ld(e, t, n, i) {
    if (qi) {
      var o = Hd(i);
      if (o === null)
        yd(
          e,
          t,
          i,
          eu,
          n
        ), X0(e, i);
      else if (OA(
        o,
        e,
        t,
        n,
        i
      ))
        i.stopPropagation();
      else if (X0(e, i), t & 4 && -1 < NA.indexOf(e)) {
        for (; o !== null; ) {
          var c = ei(o);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var m = fl(c.pendingLanes);
                  if (m !== 0) {
                    var E = c;
                    for (E.pendingLanes |= 2, E.entangledLanes |= 2; m; ) {
                      var N = 1 << 31 - Zt(m);
                      E.entanglements[1] |= N, m &= ~N;
                    }
                    Vn(c), (Ue & 6) === 0 && (Vo = Xt() + 500, Fr(0));
                  }
                }
                break;
              case 31:
              case 13:
                E = gl(c, 2), E !== null && Ht(E, c, 2), Po(), Bd(c, 2);
            }
          if (c = Hd(i), c === null && yd(
            e,
            t,
            i,
            eu,
            n
          ), c === o) break;
          o = c;
        }
        o !== null && i.stopPropagation();
      } else
        yd(
          e,
          t,
          i,
          null,
          n
        );
    }
  }
  function Hd(e) {
    return e = Ec(e), Vd(e);
  }
  var eu = null;
  function Vd(e) {
    if (eu = null, e = dl(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = d(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return eu = e, null;
  }
  function G0(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (q2()) {
          case Op:
            return 2;
          case Dp:
            return 8;
          case _s:
          case Y2:
            return 32;
          case Mp:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var qd = !1, Ga = null, Xa = null, Ka = null, as = /* @__PURE__ */ new Map(), ls = /* @__PURE__ */ new Map(), Za = [], NA = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function X0(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        Ga = null;
        break;
      case "dragenter":
      case "dragleave":
        Xa = null;
        break;
      case "mouseover":
      case "mouseout":
        Ka = null;
        break;
      case "pointerover":
      case "pointerout":
        as.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        ls.delete(t.pointerId);
    }
  }
  function is(e, t, n, i, o, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: i,
      nativeEvent: c,
      targetContainers: [o]
    }, t !== null && (t = ei(t), t !== null && P0(t)), e) : (e.eventSystemFlags |= i, t = e.targetContainers, o !== null && t.indexOf(o) === -1 && t.push(o), e);
  }
  function OA(e, t, n, i, o) {
    switch (t) {
      case "focusin":
        return Ga = is(
          Ga,
          e,
          t,
          n,
          i,
          o
        ), !0;
      case "dragenter":
        return Xa = is(
          Xa,
          e,
          t,
          n,
          i,
          o
        ), !0;
      case "mouseover":
        return Ka = is(
          Ka,
          e,
          t,
          n,
          i,
          o
        ), !0;
      case "pointerover":
        var c = o.pointerId;
        return as.set(
          c,
          is(
            as.get(c) || null,
            e,
            t,
            n,
            i,
            o
          )
        ), !0;
      case "gotpointercapture":
        return c = o.pointerId, ls.set(
          c,
          is(
            ls.get(c) || null,
            e,
            t,
            n,
            i,
            o
          )
        ), !0;
    }
    return !1;
  }
  function K0(e) {
    var t = dl(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = d(n), t !== null) {
            e.blockedOn = t, Hp(e.priority, function() {
              k0(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(n), t !== null) {
            e.blockedOn = t, Hp(e.priority, function() {
              k0(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function tu(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = Hd(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var i = new n.constructor(
          n.type,
          n
        );
        xc = i, n.target.dispatchEvent(i), xc = null;
      } else
        return t = ei(n), t !== null && P0(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function Z0(e, t, n) {
    tu(e) && n.delete(t);
  }
  function DA() {
    qd = !1, Ga !== null && tu(Ga) && (Ga = null), Xa !== null && tu(Xa) && (Xa = null), Ka !== null && tu(Ka) && (Ka = null), as.forEach(Z0), ls.forEach(Z0);
  }
  function nu(e, t) {
    e.blockedOn === t && (e.blockedOn = null, qd || (qd = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      DA
    )));
  }
  var au = null;
  function $0(e) {
    au !== e && (au = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        au === e && (au = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], i = e[t + 1], o = e[t + 2];
          if (typeof i != "function") {
            if (Vd(i || n) === null)
              continue;
            break;
          }
          var c = ei(n);
          c !== null && (e.splice(t, 3), t -= 3, xf(
            c,
            {
              pending: !0,
              data: o,
              method: n.method,
              action: i
            },
            i,
            o
          ));
        }
      }
    ));
  }
  function Yi(e) {
    function t(N) {
      return nu(N, e);
    }
    Ga !== null && nu(Ga, e), Xa !== null && nu(Xa, e), Ka !== null && nu(Ka, e), as.forEach(t), ls.forEach(t);
    for (var n = 0; n < Za.length; n++) {
      var i = Za[n];
      i.blockedOn === e && (i.blockedOn = null);
    }
    for (; 0 < Za.length && (n = Za[0], n.blockedOn === null); )
      K0(n), n.blockedOn === null && Za.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (i = 0; i < n.length; i += 3) {
        var o = n[i], c = n[i + 1], m = o[jt] || null;
        if (typeof c == "function")
          m || $0(n);
        else if (m) {
          var E = null;
          if (c && c.hasAttribute("formAction")) {
            if (o = c, m = c[jt] || null)
              E = m.formAction;
            else if (Vd(o) !== null) continue;
          } else E = m.action;
          typeof E == "function" ? n[i + 1] = E : (n.splice(i, 3), i -= 3), $0(n);
        }
      }
  }
  function F0() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(m) {
            return o = m;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      o !== null && (o(), o = null), i || setTimeout(n, 20);
    }
    function n() {
      if (!i && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var i = !1, o = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        i = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), o !== null && (o(), o = null);
      };
    }
  }
  function Yd(e) {
    this._internalRoot = e;
  }
  lu.prototype.render = Yd.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(s(409));
    var n = t.current, i = en();
    q0(n, i, e, t, null, null);
  }, lu.prototype.unmount = Yd.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      q0(e.current, 2, null, e, null, null), Po(), t[Wl] = null;
    }
  };
  function lu(e) {
    this._internalRoot = e;
  }
  lu.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Lp();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < Za.length && t !== 0 && t < Za[n].priority; n++) ;
      Za.splice(n, 0, e), n === 0 && K0(e);
    }
  };
  var Q0 = l.version;
  if (Q0 !== "19.3.1")
    throw Error(
      s(
        527,
        Q0,
        "19.3.1"
      )
    );
  pe.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
    return e = b(t), e = e !== null ? y(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var MA = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: re,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var iu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!iu.isDisabled && iu.supportsFiber)
      try {
        hr = iu.inject(
          MA
        ), Kt = iu;
      } catch {
      }
  }
  return ss.createRoot = function(e, t) {
    if (!u(e)) throw Error(s(299));
    var n = !1, i = "", o = Vv, c = qv, m = Yv;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (i = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (m = t.onRecoverableError)), t = H0(
      e,
      1,
      !1,
      null,
      null,
      n,
      i,
      null,
      o,
      c,
      m,
      F0
    ), e[Wl] = t.current, vd(e), new Yd(t);
  }, ss.hydrateRoot = function(e, t, n) {
    if (!u(e)) throw Error(s(299));
    var i = !1, o = "", c = Vv, m = qv, E = Yv, N = null;
    return n != null && (n.unstable_strictMode === !0 && (i = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onUncaughtError !== void 0 && (c = n.onUncaughtError), n.onCaughtError !== void 0 && (m = n.onCaughtError), n.onRecoverableError !== void 0 && (E = n.onRecoverableError), n.formState !== void 0 && (N = n.formState)), t = H0(
      e,
      1,
      !0,
      t,
      n ?? null,
      i,
      o,
      N,
      c,
      m,
      E,
      F0
    ), t.context = V0(null), n = t.current, i = en(), i = pc(i), o = Ma(i), o.callback = null, _a(n, o, i), n = i, t.current.lanes = n, pr(t, n), Vn(t), e[Wl] = t.current, vd(e), new lu(t);
  }, ss.version = "19.3.1", ss;
}
var r1;
function YA() {
  if (r1) return kd.exports;
  r1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (l) {
        console.error(l);
      }
  }
  return a(), kd.exports = qA(), kd.exports;
}
var PA = YA(), Vu = Mb(), v = um();
const kA = /* @__PURE__ */ Db(v), Kl = /* @__PURE__ */ jA({
  __proto__: null,
  default: kA
}, [v]);
function GA(a) {
  const l = v.useRef(null);
  return l.current === null && (l.current = a()), l.current;
}
function XA(a, l) {
  a.indexOf(l) === -1 && a.push(l);
}
function qu(a, l) {
  const r = a.indexOf(l);
  r > -1 && a.splice(r, 1);
}
const ll = (a, l, r) => r > l ? l : r < a ? a : r, da = {}, _b = (a) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(a), cm = (a) => typeof a == "object" && a !== null, jb = (a) => /^0[^.\s]+$/u.test(a);
// @__NO_SIDE_EFFECTS__
function KA(a) {
  let l;
  return () => (l === void 0 && (l = a()), l);
}
const Cs = /* @__NO_SIDE_EFFECTS__ */ (a) => a, fm = (...a) => a.reduce((l, r) => (s) => r(l(s))), hs = /* @__NO_SIDE_EFFECTS__ */ (a, l, r) => {
  const s = l - a;
  return s ? (r - a) / s : 1;
};
class s1 {
  constructor() {
    this.subscriptions = [];
  }
  add(l) {
    return XA(this.subscriptions, l), () => this.remove(l);
  }
  remove(l) {
    qu(this.subscriptions, l);
  }
  notify(l, r, s) {
    const u = this.subscriptions.length;
    if (u)
      if (u === 1)
        this.subscriptions[0](l, r, s);
      else
        for (let f = 0; f < u; f++) {
          const d = this.subscriptions[f];
          d && d(l, r, s);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const vn = /* @__NO_SIDE_EFFECTS__ */ (a) => a * 1e3, gn = /* @__NO_SIDE_EFFECTS__ */ (a) => a / 1e3, zb = /* @__NO_SIDE_EFFECTS__ */ (a, l) => l ? a * (1e3 / l) : 0, ZA = (a, l, r) => {
  const s = l - a;
  return ((r - a) % s + s) % s + a;
}, $d = (a, l, r) => a * (3 * (1 - a) * ((1 - a) * l + a * r) + a * a);
// @__NO_SIDE_EFFECTS__
function As(a, l, r, s) {
  return a === l && r === s ? Cs : (u) => {
    let f = 0, d = 1, h = u;
    for (let g = 0; ; g++) {
      h >= f && h <= d || (h = (f + d) / 2);
      const b = $d(h, a, r) - u;
      if (b * b < 1e-28 || g === 40)
        break;
      b > 0 ? d = h : f = h, h -= b * 1e-7 / ($d(h + 1e-7, a, r) - u - b);
    }
    return $d(h, l, s);
  };
}
const Ub = /* @__NO_SIDE_EFFECTS__ */ (a) => (l) => l <= 0.5 ? a(2 * l) / 2 : (2 - a(2 * (1 - l))) / 2, dm = /* @__NO_SIDE_EFFECTS__ */ (a) => (l) => 1 - a(1 - l), Bb = /* @__PURE__ */ As(0.33, 1.53, 0.69, 0.99), hm = /* @__PURE__ */ dm(Bb), Lb = /* @__PURE__ */ Ub(hm), Hb = (a) => a >= 1 ? 1 : (a *= 2) < 1 ? 0.5 * hm(a) : 0.5 * (2 - Math.pow(2, -10 * (a - 1))), mm = (a) => 1 - Math.sin(Math.acos(a)), $A = /* @__PURE__ */ dm(mm), Vb = /* @__PURE__ */ Ub(mm), FA = /* @__PURE__ */ As(0.42, 0, 1, 1), QA = /* @__PURE__ */ As(0, 0, 0.58, 1), pm = /* @__PURE__ */ As(0.42, 0, 0.58, 1), qb = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] != "number";
// @__NO_SIDE_EFFECTS__
function Yb(a, l) {
  return /* @__PURE__ */ qb(a) ? a[ZA(0, a.length, l)] : a;
}
const gm = /* @__NO_SIDE_EFFECTS__ */ (a) => Array.isArray(a) && typeof a[0] == "number", IA = {
  linear: Cs,
  easeIn: FA,
  easeInOut: pm,
  easeOut: QA,
  circIn: mm,
  circInOut: Vb,
  circOut: $A,
  backIn: hm,
  backInOut: Lb,
  backOut: Bb,
  anticipate: Hb
}, JA = (a) => typeof a == "string", o1 = (a) => {
  if (/* @__PURE__ */ gm(a)) {
    const [l, r, s, u] = a;
    return /* @__PURE__ */ As(l, r, s, u);
  } else if (JA(a))
    return IA[a];
  return a;
}, Wa = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
};
let gu;
function WA() {
  gu = void 0;
}
const ot = {
  now: () => (gu === void 0 && ot.set(Wa.isProcessing || da.useManualTiming ? Wa.timestamp : performance.now()), gu),
  set: (a) => {
    gu = a, queueMicrotask(WA);
  }
}, Ii = (a) => Math.round(a * 1e5) / 1e5, ew = (a) => (l) => typeof l == "string" && l.startsWith(a), tw = /* @__PURE__ */ ew("var(--"), vm = (a) => tw(a) ? nw.test(a.split("/*")[0].trim()) : !1, nw = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Fd(a) {
  return typeof a != "string" ? !1 : a.split("/*")[0].includes("var(--");
}
const ir = {
  test: (a) => typeof a == "number",
  parse: parseFloat,
  transform: (a) => a
}, ms = {
  ...ir,
  transform: (a) => ll(0, 1, a)
}, ru = {
  ...ir,
  default: 1
}, ym = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function aw(a) {
  return a == null;
}
const lw = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, bm = (a, l) => (r) => !!(typeof r == "string" && lw.test(r) && r.startsWith(a) || l && !aw(r) && Object.prototype.hasOwnProperty.call(r, l)), Pb = (a, l, r) => (s) => {
  if (typeof s != "string")
    return s;
  const [u, f, d, h] = s.match(ym);
  return {
    [a]: parseFloat(u),
    [l]: parseFloat(f),
    [r]: parseFloat(d),
    alpha: h !== void 0 ? parseFloat(h) : 1
  };
}, iw = (a) => ll(0, 255, a), Qd = {
  ...ir,
  transform: (a) => Math.round(iw(a))
}, Ll = {
  test: /* @__PURE__ */ bm("rgb", "red"),
  parse: /* @__PURE__ */ Pb("red", "green", "blue"),
  transform: ({ red: a, green: l, blue: r, alpha: s = 1 }) => "rgba(" + Qd.transform(a) + ", " + Qd.transform(l) + ", " + Qd.transform(r) + ", " + Ii(ms.transform(s)) + ")"
}, su = (a, l, r) => {
  const s = a.substring(1 + l * r, 1 + (l + 1) * r);
  return r > 1 ? s : s + s;
};
function rw(a) {
  const l = a.length > 5 ? 2 : 1, r = su(a, 3, l);
  return {
    red: parseInt(su(a, 0, l), 16),
    green: parseInt(su(a, 1, l), 16),
    blue: parseInt(su(a, 2, l), 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const bh = {
  test: /* @__PURE__ */ bm("#"),
  parse: rw,
  transform: Ll.transform
}, ws = /* @__NO_SIDE_EFFECTS__ */ (a) => ({
  test: (l) => typeof l == "string" && l.endsWith(a) && l.split(" ").length === 1,
  parse: parseFloat,
  transform: (l) => `${l}${a}`
}), sa = /* @__PURE__ */ ws("deg"), Ji = /* @__PURE__ */ ws("%"), fe = /* @__PURE__ */ ws("px"), sw = /* @__PURE__ */ ws("vh"), ow = /* @__PURE__ */ ws("vw"), u1 = {
  ...Ji,
  parse: (a) => Ji.parse(a) / 100,
  transform: (a) => Ji.transform(a * 100)
}, $i = {
  test: /* @__PURE__ */ bm("hsl", "hue"),
  parse: /* @__PURE__ */ Pb("hue", "saturation", "lightness"),
  transform: ({ hue: a, saturation: l, lightness: r, alpha: s = 1 }) => "hsla(" + Math.round(a) + ", " + Ji.transform(Ii(l)) + ", " + Ji.transform(Ii(r)) + ", " + Ii(ms.transform(s)) + ")"
}, ft = {
  test: (a) => Ll.test(a) || bh.test(a) || $i.test(a),
  parse: (a) => Ll.test(a) ? Ll.parse(a) : $i.test(a) ? $i.parse(a) : bh.parse(a),
  transform: (a) => typeof a == "string" ? a : a.hasOwnProperty("red") ? Ll.transform(a) : $i.transform(a),
  getAnimatableNone: (a) => {
    const l = ft.parse(a);
    return l.alpha = 0, ft.transform(l);
  }
}, uw = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, kb = /* @__PURE__ */ new RegExp(ym.source), Gb = /* @__PURE__ */ new RegExp(uw.source, "i");
function cw(a) {
  return isNaN(a) && typeof a == "string" && (kb.test(a) || Gb.test(a));
}
const Xb = "number", Kb = "color", fw = "var", dw = "var(", c1 = "${}", hw = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?![a-z]*\()/giu;
function mw(a) {
  const l = a.toString();
  return kb.test(l) || Gb.test(l);
}
function ps(a) {
  const l = a.toString(), r = [], s = {
    color: [],
    number: [],
    var: []
  }, u = [];
  let f = 0;
  const h = l.replace(hw, (g) => (ft.test(g) ? (s.color.push(f), u.push(Kb), r.push(ft.parse(g))) : g.startsWith(dw) ? (s.var.push(f), u.push(fw), r.push(g)) : (s.number.push(f), u.push(Xb), r.push(parseFloat(g))), ++f, c1)).split(c1);
  return { values: r, split: h, indexes: s, types: u };
}
function pw(a) {
  return ps(a).values;
}
function Sm({ split: a, types: l }) {
  const r = a.length;
  return (s) => {
    let u = "";
    for (let f = 0; f < r; f++)
      if (u += a[f], s[f] !== void 0) {
        const d = l[f];
        d === Xb ? u += Ii(s[f]) : d === Kb ? u += ft.transform(s[f]) : u += s[f];
      }
    return u;
  };
}
function gw(a) {
  return Sm(ps(a));
}
const vw = (a) => typeof a == "number" ? 0 : ft.test(a) ? ft.getAnimatableNone(a) : a, yw = (a, l) => typeof a == "number" ? l?.trim().endsWith("/") ? a : 0 : vw(a);
function bw(a) {
  const l = ps(a);
  return Sm(l)(l.values.map((s, u) => yw(s, l.split[u])));
}
const Qa = {
  test: cw,
  parse: pw,
  createTransformer: gw,
  getAnimatableNone: bw
};
function Id(a, l, r) {
  return r < 0 && (r += 1), r > 1 && (r -= 1), r < 1 / 6 ? a + (l - a) * 6 * r : r < 1 / 2 ? l : r < 2 / 3 ? a + (l - a) * (2 / 3 - r) * 6 : a;
}
function Sw({ hue: a, saturation: l, lightness: r, alpha: s }) {
  a /= 360, l /= 100, r /= 100;
  let u = 0, f = 0, d = 0;
  if (!l)
    u = f = d = r;
  else {
    const h = r < 0.5 ? r * (1 + l) : r + l - r * l, g = 2 * r - h;
    u = Id(g, h, a + 1 / 3), f = Id(g, h, a), d = Id(g, h, a - 1 / 3);
  }
  return {
    red: Math.round(u * 255),
    green: Math.round(f * 255),
    blue: Math.round(d * 255),
    alpha: s
  };
}
function wu(a, l) {
  return (r) => r > 0 ? l : a;
}
const Zl = (a, l, r) => a + (l - a) * r, Jd = (a, l, r) => {
  const s = a * a, u = r * (l * l - s) + s;
  return u < 0 ? 0 : Math.sqrt(u);
}, xw = [bh, Ll, $i], Ew = (a) => xw.find((l) => l.test(a));
function f1(a) {
  const l = Ew(a);
  if (!l)
    return !1;
  let r = l.parse(a);
  return l === $i && (r = Sw(r)), r;
}
const d1 = (a, l) => {
  const r = f1(a), s = f1(l);
  if (!r || !s)
    return wu(a, l);
  const u = { ...r };
  return (f) => (u.red = Jd(r.red, s.red, f), u.green = Jd(r.green, s.green, f), u.blue = Jd(r.blue, s.blue, f), u.alpha = Zl(r.alpha, s.alpha, f), Ll.transform(u));
}, Sh = /* @__PURE__ */ new Set(["none", "hidden"]);
function Tw(a, l) {
  return Sh.has(a) ? (r) => r <= 0 ? a : l : (r) => r >= 1 ? l : a;
}
function Cw(a, l) {
  return (r) => Zl(a, l, r);
}
function xm(a) {
  return typeof a == "number" ? Cw : typeof a == "string" ? vm(a) ? wu : ft.test(a) ? d1 : Rw : Array.isArray(a) ? Zb : typeof a == "object" ? ft.test(a) ? d1 : Aw : wu;
}
function Zb(a, l) {
  const r = [...a], s = r.length, u = a.map((f, d) => xm(f)(f, l[d]));
  return (f) => {
    for (let d = 0; d < s; d++)
      r[d] = u[d](f);
    return r;
  };
}
function Aw(a, l) {
  const r = { ...a, ...l }, s = {};
  for (const u in r)
    a[u] !== void 0 && l[u] !== void 0 && (s[u] = xm(a[u])(a[u], l[u]));
  return (u) => {
    for (const f in s)
      r[f] = s[f](u);
    return r;
  };
}
function ww(a, l) {
  const r = [], s = { color: 0, var: 0, number: 0 };
  for (let u = 0; u < l.values.length; u++) {
    const f = l.types[u], d = a.indexes[f][s[f]], h = a.values[d] ?? 0;
    r[u] = h, s[f]++;
  }
  return r;
}
const Rw = (a, l) => {
  const r = ps(a), s = ps(l);
  return r.indexes.var.length === s.indexes.var.length && r.indexes.color.length === s.indexes.color.length && r.indexes.number.length >= s.indexes.number.length ? Sh.has(a) && !s.values.length || Sh.has(l) && !r.values.length ? Tw(a, l) : fm(Zb(ww(r, s), s.values), Sm(s)) : wu(a, l);
}, h1 = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Nw(a, l) {
  const r = h1.exec(a);
  if (!r)
    return;
  const s = h1.exec(l);
  if (!s || r[2] !== s[2])
    return;
  const u = r[2], f = parseFloat(r[1]), d = parseFloat(s[1]);
  return (h) => Ii(Zl(f, d, h)) + u;
}
function Em(a, l, r) {
  if (typeof a == "number" && typeof l == "number" && typeof r == "number")
    return Zl(a, l, r);
  if (typeof a == "string" && typeof l == "string") {
    const u = Nw(a, l);
    if (u)
      return u;
  }
  return xm(a)(a, l);
}
const ou = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
function Ow(a) {
  let l = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), s = !1, u = !1, f;
  const d = /* @__PURE__ */ new Set();
  let h = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function g(y) {
    d.has(y) && (r.add(y), a()), (f = y)(h);
  }
  const b = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (y, p = !1, x = !1) => {
      const T = x && s, w = T ? l : r;
      return p && d.add(y), T && y !== f && w.delete(y), w.add(y), y;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (y) => {
      r.delete(y), d.delete(y);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (y) => {
      if (h = y, s) {
        u = !0;
        return;
      }
      s = !0;
      const p = l;
      l = r, r = p, l.forEach(g), l.clear(), f = void 0, s = !1, u && (u = !1, b.process(y));
    }
  };
  return b;
}
const Dw = 40;
function Mw(a, l, r = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
}) {
  let s = !1, u = !0;
  const f = () => s = !0, d = ou.reduce((M, j) => (M[j] = Ow(f), M), {}), { setup: h, read: g, resolveKeyframes: b, preUpdate: y, update: p, preRender: x, render: T, postRender: w } = d, A = () => {
    const M = da.useManualTiming, j = M ? r.timestamp : performance.now();
    s = !1, M || (r.delta = u ? 1e3 / 60 : Math.max(Math.min(j - r.timestamp, Dw), 1)), r.timestamp = j, r.isProcessing = !0, h.process(r), g.process(r), b.process(r), y.process(r), p.process(r), x.process(r), T.process(r), w.process(r), r.isProcessing = !1, s && l && (u = !1, a(A));
  }, C = () => {
    s = !0, u = !0, r.isProcessing || a(A);
  };
  return { schedule: ou.reduce((M, j) => {
    const P = d[j];
    return M[j] = (K, z = !1, Z = !1) => (s || C(), P.schedule(K, z, Z)), M;
  }, {}), cancel: (M) => {
    for (let j = 0; j < ou.length; j++)
      d[ou[j]].cancel(M);
  }, state: r, steps: d };
}
const { schedule: Pn, cancel: _w } = /* @__PURE__ */ Mw(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Cs, !0, Wa), $b = (a) => {
  const l = ({ timestamp: r }) => a(r);
  return {
    start: (r = !0) => Pn.update(l, r),
    stop: () => _w(l),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Wa.isProcessing ? Wa.timestamp : ot.now()
  };
}, Fb = (a, l, r = 10) => {
  let s = "";
  const u = Math.max(Math.round(l / r), 2);
  for (let f = 0; f < u; f++)
    s += Math.round(a(f / (u - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${s.substring(0, s.length - 2)})`;
}, Tm = 2e4;
function Cm(a, l = 50, r = Tm, s) {
  let u = 0, f = a.next(u);
  for (; !f.done && u < r; )
    u += l, f = a.next(u);
  return u >= r ? 1 / 0 : u;
}
function Qb(a, l = 100, r) {
  const { keyframes: s, velocity: u } = a, f = s && s[s.length - 1] - s[0], d = r({
    ...a,
    velocity: u && f ? u * l / f : u,
    keyframes: [0, l]
  }), h = Math.min(Cm(d), Tm);
  return {
    type: "keyframes",
    ease: (g) => d.next(h * g).value / l,
    duration: /* @__PURE__ */ gn(h)
  };
}
const m1 = 100, p1 = 10, jw = 1, zw = 800, Ib = 0.3, Uw = 0.3, Bw = 0.01, Lw = 2, Hw = 5e-3, Vw = 0.5, qw = 0.01, Yw = 10, g1 = 0.05, Jb = (a) => a < 0 ? 1 / Math.max(1 + a, g1) : Math.max(1 - a, g1);
function Wb(a, l) {
  if (!(a > 1))
    return 1;
  const r = Math.sqrt(a * a - 1), s = a - r, u = a + r, f = 2 * r * Math.exp(-l) * (1 + l);
  return eS((d) => u * Math.exp(-s * d) - s * Math.exp(-u * d) - f, (d) => Math.exp(-u * d) - Math.exp(-s * d), l) / l;
}
function xh(a, l) {
  return a * Math.sqrt(1 - l * l);
}
const Pw = 12;
function eS(a, l, r) {
  let s = r;
  for (let u = 1; u < Pw; u++)
    s = s - a(s) / l(s);
  return s;
}
const Wd = 1e-3;
function kw({ duration: a = zw, bounce: l = Ib }) {
  let r, s;
  const u = Jb(l);
  a = ll(qw, Yw, /* @__PURE__ */ gn(a)), u < 1 ? (r = (b) => {
    const y = b * u, p = y * a, x = xh(b, u), T = Math.exp(-p);
    return Wd - y / x * T;
  }, s = (b) => {
    const p = b * u * a, x = u * u * b * b * a, T = Math.exp(-p), w = xh(b * b, u);
    return (-r(b) + Wd > 0 ? -1 : 1) * -x * T / w;
  }) : (r = (b) => {
    const y = Math.exp(-b * a), p = b * a + 1;
    return -Wd + y * p;
  }, s = (b) => {
    const y = Math.exp(-b * a), p = -b * (a * a);
    return y * p;
  });
  const f = 5 / a, d = eS(r, s, f), h = d * Wb(u, d * a), g = h * h;
  return {
    stiffness: g,
    damping: u * 2 * Math.sqrt(g),
    duration: /* @__PURE__ */ vn(a)
  };
}
const Eh = (a, l) => (l ? a >= 0 : a > 0) && a < 1 / 0;
function eh(a, l) {
  if (Eh(a, l))
    return a;
}
function Gw(a) {
  const l = eh(a.stiffness), r = eh(a.damping, !0), s = eh(a.mass), u = {
    ...a,
    stiffness: l ?? m1,
    damping: r ?? p1,
    mass: s ?? jw,
    isResolvedFromDuration: !1,
    // stiffness/damping/mass overrides duration/bounce
    isTimeDefined: (l ?? r ?? s) === void 0 && (a.duration !== void 0 || a.bounce !== void 0)
  };
  if (u.isTimeDefined) {
    if (a.visualDuration) {
      const f = Jb(a.bounce || 0), d = 2 * Math.PI / (a.visualDuration * 1.2) * Wb(f, 2 * Math.PI / 1.2);
      u.stiffness = d * d, u.damping = 2 * f * Math.sqrt(u.stiffness);
    } else
      Object.assign(u, kw(u)), u.isResolvedFromDuration = !0;
    (!Eh(u.stiffness) || !Eh(u.damping, !0)) && (u.stiffness = m1, u.damping = p1);
  }
  return u;
}
function v1(a = Uw, l = Ib) {
  const r = typeof a != "object" ? {
    visualDuration: a,
    keyframes: [0, 1],
    bounce: l
  } : a, s = r.keyframes[0], u = r.keyframes[r.keyframes.length - 1], f = { done: !1, value: s }, { stiffness: d, damping: h, mass: g, duration: b, isResolvedFromDuration: y, isTimeDefined: p } = Gw({ ...r }), x = (z) => p ? 0 : -/* @__PURE__ */ gn(z), T = h / (2 * Math.sqrt(d * g)), w = /* @__PURE__ */ gn(Math.sqrt(d / g)), A = T * w, C = {
    target: u,
    delta: u - s,
    velocity: x(r.velocity || 0) || 0,
    restSpeed: 0,
    restDelta: 0
  }, D = () => {
    const z = Math.abs(C.delta) < 5;
    C.restSpeed = r.restSpeed || (z ? Bw : Lw), C.restDelta = r.restDelta || (z ? Hw : Vw);
  };
  D();
  let O, M, j;
  if (T < 1) {
    const z = xh(w, T), Z = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    j = () => {
      Z.A = (C.velocity + A * C.delta) / z, Z.sinC = A * Z.A + C.delta * z, Z.cosC = A * C.delta - Z.A * z;
    };
    const le = (ee) => {
      ee !== Z.t && (Z.t = ee, Z.env = Math.exp(-A * ee), Z.sin = Math.sin(z * ee), Z.cos = Math.cos(z * ee));
    };
    O = (ee) => (le(ee), C.target - Z.env * (Z.A * Z.sin + C.delta * Z.cos)), M = (ee) => (le(ee), Z.env * (Z.sinC * Z.sin + Z.cosC * Z.cos));
  } else if (T === 1) {
    O = (Z) => C.target - Math.exp(-w * Z) * (C.delta + (C.velocity + w * C.delta) * Z);
    const z = { C: 0 };
    j = () => {
      z.C = C.velocity + w * C.delta;
    }, M = (Z) => Math.exp(-w * Z) * (w * z.C * Z - C.velocity);
  } else {
    const z = w * Math.sqrt(T * T - 1), Z = A - z, le = A + z, ee = z < 1 || p ? 1 / 0 : 300 / z, se = (ue, me) => Math.exp(me > ee ? (A - ue) * ee - A * me : -ue * me), te = { S: 0, F: 0 };
    j = () => {
      const ue = (C.velocity + A * C.delta) / z;
      te.S = (C.delta + ue) / 2, te.F = (C.delta - ue) / 2;
    }, O = (ue) => C.target - te.S * se(Z, ue) - te.F * se(le, ue), M = (ue) => Z * te.S * se(Z, ue) + le * te.F * se(le, ue);
  }
  j();
  const P = y && b || null, K = {
    calculatedDuration: P,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (z, Z) => {
      C.target = z[z.length - 1], C.delta = C.target - z[0], C.velocity = x(Z), r.restSpeed && r.restDelta || D(), K.calculatedDuration = P, f.done = !1, j();
    },
    velocity: (z) => /* @__PURE__ */ vn(M(z)),
    next: (z) => {
      const Z = O(z);
      if (y)
        f.done = z >= b;
      else {
        const le = /* @__PURE__ */ vn(M(z));
        f.done = Math.abs(le) <= C.restSpeed && Math.abs(C.target - Z) <= C.restDelta;
      }
      return f.value = f.done ? C.target : Z, f;
    },
    toString: () => {
      const z = Math.min(Cm(K), Tm), Z = Fb((le) => K.next(z * le).value, z, 30);
      return z + "ms " + Z;
    },
    toTransition: () => {
    }
  };
  return K;
}
const Am = /* @__PURE__ */ Object.assign(v1, {
  applyToOptions: (a) => {
    const l = Qb(a, 100, v1);
    return a.ease = l.ease, a.duration = /* @__PURE__ */ vn(l.duration), a.type = "keyframes", a;
  }
});
function Ru({ keyframes: a, velocity: l = 0, power: r = 0.8, timeConstant: s = 325, bounceDamping: u = 10, bounceStiffness: f = 500, modifyTarget: d, min: h, max: g, restDelta: b = 0.5, restSpeed: y }) {
  const p = a[0], x = {
    done: !1,
    value: p
  }, T = (z) => z < h || z > g, w = (z) => h === void 0 ? g : g === void 0 || Math.abs(h - z) < Math.abs(g - z) ? h : g;
  let A = r * l;
  const C = p + A, D = d ? d(C) : C;
  D !== C && (A = D - p);
  const O = (z) => -A * Math.exp(-z / s), M = (z) => {
    const Z = O(z);
    x.done = Math.abs(Z) <= b, x.value = x.done ? D : z ? D + Z : p;
  };
  let j, P;
  const K = (z) => {
    T(x.value) && (j = z, P = Am({
      keyframes: [x.value, w(x.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -O(z) / s * 1e3,
      damping: u,
      stiffness: f,
      restDelta: b,
      restSpeed: y
    }));
  };
  return K(0), {
    calculatedDuration: null,
    next: (z) => {
      let Z = !1;
      return !P && j === void 0 && (Z = !0, M(z), K(z)), j !== void 0 && z >= j ? P.next(z - j) : (!Z && M(z), x);
    }
  };
}
function Xw(a, l, r) {
  const s = [], u = da.mix || Em, f = a.length - 1;
  for (let d = 0; d < f; d++) {
    let h = r?.(a[d], a[d + 1]) || u(a[d], a[d + 1]);
    if (l) {
      const g = Array.isArray(l) ? l[d] || Cs : l;
      h = fm(g, h);
    }
    s.push(h);
  }
  return s;
}
function Kw(a, l, { clamp: r = !0, ease: s, mixer: u } = {}) {
  const f = a.length;
  if (f === 1)
    return () => l[0];
  if (f === 2 && l[0] === l[1])
    return () => l[1];
  const d = a[0] === a[1];
  a[0] > a[f - 1] && (a = [...a].reverse(), l = [...l].reverse());
  const h = Xw(l, s, u), g = h.length, b = (y) => {
    if (d && y < a[0])
      return l[0];
    let p = 0;
    if (g > 1)
      for (; p < a.length - 2 && !(y < a[p + 1]); p++)
        ;
    const x = /* @__PURE__ */ hs(a[p], a[p + 1], y);
    return h[p](x);
  };
  return r ? (y) => b(ll(a[0], a[f - 1], y)) : b;
}
function tS(a, l) {
  const r = a[a.length - 1];
  for (let s = 1; s <= l; s++) {
    const u = /* @__PURE__ */ hs(0, l, s);
    a.push(Zl(r, 1, u));
  }
}
function Yu(a) {
  const l = [0];
  return tS(l, a.length - 1), l;
}
function Zw(a, l) {
  return a.map((r) => r * l);
}
function $w(a, l) {
  return a.map(() => l || pm).splice(0, a.length - 1);
}
function Ia({ duration: a = 300, keyframes: l, times: r, ease: s = "easeInOut", mixer: u }) {
  const f = typeof l[0] == "number" ? void 0 : u, d = /* @__PURE__ */ qb(s) ? s.map(o1) : o1(s) || pm, h = {
    done: !1,
    value: l[0]
  };
  if (!f && l.length === 2 && !Array.isArray(d) && (!r || r.length !== 2 || r[0] === 0 && r[1] === 1)) {
    const [y, p] = l, x = y === p ? void 0 : (da.mix || Em)(y, p);
    return {
      calculatedDuration: a,
      next: (T) => (h.value = x ? x(d(a > 0 ? ll(0, 1, T / a) : 1)) : p, h.done = T >= a, h)
    };
  }
  const g = Zw(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    r && r.length === l.length ? r : Yu(l),
    a
  ), b = Kw(g, l, {
    ease: Array.isArray(d) ? d : $w(l, d),
    mixer: f
  });
  return {
    calculatedDuration: a,
    next: (y) => (h.value = b(y), h.done = y >= a, h)
  };
}
const Fw = 5;
function Qw(a, l, r) {
  const s = Math.max(l - Fw, 0);
  return /* @__PURE__ */ zb(r - a(s), l - s);
}
function Iw(a, l, r = 0) {
  return l <= 0 ? r : a.velocity ? a.velocity(l) : Qw((s) => a.next(s).value, l, a.next(l).value);
}
const Jw = (a) => a !== null;
function gs(a, { repeat: l, repeatType: r = "loop" }, s, u = 1) {
  const f = a.filter(Jw), h = u < 0 || l && r !== "loop" && l % 2 === 1 ? 0 : f.length - 1;
  return !h || s === void 0 ? f[h] : s;
}
const Ww = {
  decay: Ru,
  inertia: Ru,
  tween: Ia,
  keyframes: Ia,
  spring: Am
};
function nS(a) {
  typeof a.type == "string" && (a.type = Ww[a.type]);
}
const eR = 40, aS = (a, l) => l - a > eR && !da.useManualTiming ? l : a;
function tR(a, l) {
  return {
    kind: a,
    animation: l,
    timestamp: ot.now(),
    frameTimestamp: Wa.timestamp,
    frameIsProcessing: Wa.isProcessing
  };
}
function lS(a, l, r) {
  const s = globalThis.__MOTION_INSPECT__;
  if (s)
    try {
      s({
        ...tR("animation-start", a),
        options: r ? { ...l, ...r } : l
      });
    } catch {
    }
}
class wm {
  constructor() {
    this.isResolved = !1;
  }
  get finished() {
    return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((l) => {
      this._resolve = l;
    })), this._finished;
  }
  updateFinished() {
    this._finished = this._resolve = void 0, this.isResolved = !1;
  }
  notifyFinished() {
    this.isResolved = !0, this._resolve?.();
  }
  /**
   * Allows the animation to be awaited.
   *
   * @deprecated Use `finished` instead.
   */
  then(l, r) {
    return this.finished.then(l, r);
  }
}
const nR = (a) => a / 100, Th = (a) => Math.round(a * 1e4) / 1e4;
class vs extends wm {
  constructor(l) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: r } = this.options;
      r && r.updatedAt !== ot.now() && this.tick(ot.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = l, this.initAnimation(), this.play(), l.autoplay === !1 && this.pause(), lS(this, this.options);
  }
  initAnimation() {
    const { options: l } = this;
    nS(l);
    const { type: r = Ia, repeat: s = 0, repeatDelay: u = 0, repeatType: f, velocity: d = 0 } = l;
    let { keyframes: h } = l;
    const g = r || Ia;
    this.mixKeyframes = void 0, g !== Ia && typeof h[0] != "number" && (this.mixKeyframes = fm(nR, l.mixer?.(h[0], h[1]) || Em(h[0], h[1])), h = [0, 100]);
    const b = g(h === l.keyframes ? l : { ...l, keyframes: h });
    f === "mirror" && (this.mirroredGenerator = g({
      ...l,
      keyframes: [...h].reverse(),
      velocity: -d
    })), b.calculatedDuration === null && (b.calculatedDuration = Cm(b));
    const { calculatedDuration: y } = b;
    this.calculatedDuration = y, this.resolvedDuration = y + u, this.totalDuration = this.resolvedDuration * (s + 1) - u, this.generator = b;
  }
  updateTime(l) {
    this.currentTime = this.holdTime ?? Math.round(l - this.startTime) * this.playbackSpeed;
  }
  tick(l, r = !1) {
    const { generator: s, totalDuration: u, calculatedDuration: f } = this;
    if (this.startTime === null)
      return s.next(0);
    const { delay: d = 0, keyframes: h, type: g, onUpdate: b, finalKeyframe: y } = this.options;
    this.startTime === this.pendingStartTime && (this.startTime = aS(this.startTime, l)), this.pendingStartTime = void 0, this.speed > 0 ? this.startTime = Math.min(this.startTime, l) : this.speed < 0 && (this.startTime = Math.min(l - u / this.speed, this.startTime)), r ? this.currentTime = l : this.updateTime(l);
    const p = this.currentTime - d * (this.playbackSpeed >= 0 ? 1 : -1), x = this.playbackSpeed >= 0 ? p < 0 : p > u;
    this.currentTime = Math.max(p, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = u);
    const T = this.generate(this.currentTime, x);
    let { done: w } = T;
    x || (w = this.playbackSpeed >= 0 ? f < 1 / 0 ? this.currentTime >= u : w : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && w);
    return A && g !== Ru && (T.value = gs(h, this.options, y, this.speed)), b && b(T.value), A && this.finish(), T;
  }
  /**
   * This animation's time, including delay, at a timestamp.
   */
  at(l) {
    return this.holdTime ?? Th((l - this.startTime) * this.playbackSpeed);
  }
  /**
   * The value at a timestamp, without changing this animation's state.
   * If resolved, it ends at the last resolved keyframe, which is in the
   * same unit as the others, rather than at finalKeyframe.
   */
  sampleAt(l, r) {
    const { options: s, totalDuration: u } = this, f = this.at(l) - (s.delay || 0);
    return f >= u && s.type !== Ru ? gs(s.keyframes, s, r ? void 0 : s.finalKeyframe) : this.generate(Math.max(f, 0), f < 0).value;
  }
  /**
   * The generator's state `currentTime` ms after the delay, without
   * changing the animation's own state.
   */
  generate(l, r) {
    const { generator: s, totalDuration: u, mixKeyframes: f, mirroredGenerator: d, resolvedDuration: h } = this, { keyframes: g, repeat: b, repeatType: y, repeatDelay: p } = this.options;
    let x = l, T = s;
    if (b) {
      const A = Math.min(l, u) / h;
      let C = Math.floor(A), D = A % 1;
      !D && A >= 1 && (D = 1), D === 1 && C--, C = Math.min(C, b + 1), !!(C % 2) && (y === "reverse" ? (D = 1 - D, p && (D -= p / h)) : y === "mirror" && (T = d)), x = ll(0, 1, D) * h;
    }
    let w;
    return r ? (this.delayState.value = g[0], w = this.delayState) : w = T.next(x), f && !r && (w.value = f(w.value)), w;
  }
  get duration() {
    return /* @__PURE__ */ gn(this.calculatedDuration);
  }
  get iterationDuration() {
    return this.duration + /* @__PURE__ */ gn(this.options.delay ?? 0);
  }
  get time() {
    return /* @__PURE__ */ gn(this.currentTime);
  }
  set time(l) {
    l = /* @__PURE__ */ vn(l), this.currentTime = l, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = l : this.driver && (this.startTime = this.driver.now() - l / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = l, this.tick(l));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Iw(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    const r = this.playbackSpeed !== l;
    r && this.driver && this.updateTime(ot.now()), this.playbackSpeed = l, r && this.driver && (this.time = /* @__PURE__ */ gn(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: l = $b, startTime: r } = this.options;
    this.driver || (this.driver = l((u) => this.tick(u))), this.options.onPlay?.();
    const s = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = s) : this.holdTime !== null ? this.startTime = s - this.holdTime / (this.playbackSpeed || 1) : this.startTime || (this.startTime = r ?? (this.pendingStartTime = s)), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(ot.now()), this.holdTime = this.currentTime;
  }
  complete() {
    this.state !== "running" && this.play(), this.state = "finished", this.holdTime = null;
  }
  finish() {
    this.notifyFinished(), this.teardown(), this.state = "finished", this.options.onComplete?.();
  }
  cancel() {
    this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), this.options.onCancel?.();
  }
  teardown() {
    this.state = "idle", this.driver?.stop(), this.driver = void 0, this.startTime = this.holdTime = null;
  }
  sample(l) {
    return this.startTime = 0, this.tick(l, !0);
  }
  attachTimeline(l) {
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver?.stop(), l.observe(this);
  }
}
const aR = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function lR(a) {
  const [l, r] = a.slice(0, -1).split("(");
  if (l === "drop-shadow")
    return a;
  const [s] = r.match(ym) || [];
  if (!s)
    return a;
  const u = r.replace(s, "");
  let f = aR.has(l) ? 1 : 0;
  return s !== r && (f *= 100), l + "(" + f + u + ")";
}
const iR = /\b([a-z-]*)\(.*?\)/gu, Ch = {
  ...Qa,
  getAnimatableNone: (a) => {
    const l = a.match(iR);
    return l ? l.map(lR).join(" ") : a;
  }
}, Ah = {
  ...Qa,
  getAnimatableNone: (a) => {
    const l = Qa.parse(a);
    return Qa.createTransformer(a)(l.map((s) => typeof s == "number" ? 0 : typeof s == "object" ? { ...s, alpha: 1 } : s));
  }
}, y1 = {
  ...ir,
  transform: Math.round
}, iS = {
  rotate: sa,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: sa,
  rotateX: sa,
  rotateY: sa,
  rotateZ: sa,
  scale: ru,
  scaleX: ru,
  scaleY: ru,
  scaleZ: ru,
  skew: sa,
  skewX: sa,
  skewY: sa,
  distance: fe,
  translateX: fe,
  translateY: fe,
  translateZ: fe,
  x: fe,
  y: fe,
  z: fe,
  perspective: fe,
  transformPerspective: fe,
  opacity: ms,
  originX: u1,
  originY: u1,
  originZ: fe
}, ql = {
  // Border props
  borderWidth: fe,
  borderTopWidth: fe,
  borderRightWidth: fe,
  borderBottomWidth: fe,
  borderLeftWidth: fe,
  borderRadius: fe,
  borderTopLeftRadius: fe,
  borderTopRightRadius: fe,
  borderBottomRightRadius: fe,
  borderBottomLeftRadius: fe,
  // Positioning props
  width: fe,
  maxWidth: fe,
  height: fe,
  maxHeight: fe,
  top: fe,
  right: fe,
  bottom: fe,
  left: fe,
  inset: fe,
  insetBlock: fe,
  insetBlockStart: fe,
  insetBlockEnd: fe,
  insetInline: fe,
  insetInlineStart: fe,
  insetInlineEnd: fe,
  // Spacing props
  padding: fe,
  paddingTop: fe,
  paddingRight: fe,
  paddingBottom: fe,
  paddingLeft: fe,
  paddingBlock: fe,
  paddingBlockStart: fe,
  paddingBlockEnd: fe,
  paddingInline: fe,
  paddingInlineStart: fe,
  paddingInlineEnd: fe,
  margin: fe,
  marginTop: fe,
  marginRight: fe,
  marginBottom: fe,
  marginLeft: fe,
  marginBlock: fe,
  marginBlockStart: fe,
  marginBlockEnd: fe,
  marginInline: fe,
  marginInlineStart: fe,
  marginInlineEnd: fe,
  // Typography
  fontSize: fe,
  // Misc
  backgroundPositionX: fe,
  backgroundPositionY: fe,
  ...iS,
  zIndex: y1,
  // SVG
  fillOpacity: ms,
  strokeOpacity: ms,
  numOctaves: y1
}, rR = {
  ...ql,
  // Color props
  color: ft,
  backgroundColor: ft,
  outlineColor: ft,
  fill: ft,
  stroke: ft,
  // Border props
  borderColor: ft,
  borderTopColor: ft,
  borderRightColor: ft,
  borderBottomColor: ft,
  borderLeftColor: ft,
  filter: Ch,
  WebkitFilter: Ch,
  mask: Ah,
  WebkitMask: Ah
}, sR = (a) => rR[a], oR = /* @__PURE__ */ new Set([Ch, Ah]);
function rS(a, l) {
  let r = sR(a);
  return oR.has(r) || (r = Qa), r.getAnimatableNone ? r.getAnimatableNone(l) : void 0;
}
function sS(a) {
  for (let l = 1; l < a.length; l++)
    a[l] ?? (a[l] = a[l - 1]);
}
const Hl = (a) => a * 180 / Math.PI, wh = (a) => {
  const l = Hl(Math.atan2(a[1], a[0]));
  return Rh(l);
}, uR = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scaleZ: () => 1,
  scale: (a) => (Math.abs(a[0]) + Math.abs(a[3])) / 2,
  rotate: wh,
  rotateZ: wh,
  skewX: (a) => Hl(Math.atan(a[1])),
  skewY: (a) => Hl(Math.atan(a[2])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[2])) / 2
}, Rh = (a) => (a = a % 360, a < 0 && (a += 360), a), b1 = wh, S1 = (a) => Math.hypot(a[0], a[1]), x1 = (a) => Math.hypot(a[4], a[5]), cR = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: S1,
  scaleY: x1,
  scaleZ: (a) => Math.hypot(a[8], a[9], a[10]),
  scale: (a) => (S1(a) + x1(a)) / 2,
  rotateX: (a) => Rh(Hl(Math.atan2(a[6], a[5]))),
  rotateY: (a) => Rh(Hl(Math.atan2(-a[2], a[0]))),
  rotateZ: b1,
  rotate: b1,
  skewX: (a) => Hl(Math.atan(a[4])),
  skewY: (a) => Hl(Math.atan(a[1])),
  skew: (a) => (Math.abs(a[1]) + Math.abs(a[4])) / 2
};
function E1(a) {
  return a.includes("scale") ? 1 : 0;
}
function Rm(a, l) {
  if (!a || a === "none")
    return E1(l);
  const r = a.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
  if (!r)
    return E1(l);
  const s = (r[1] ? cR : uR)[l], u = r[2].split(",").map((f) => parseFloat(f));
  return typeof s == "function" ? s(u) : u[s];
}
const fR = (a, l) => {
  const { transform: r = "none" } = getComputedStyle(a);
  return Rm(r, l);
}, ha = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "scaleZ",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
], ar = /* @__PURE__ */ new Set([...ha, "pathRotation"]), T1 = (a) => a === ir || a === fe, dR = /* @__PURE__ */ new Set(["x", "y", "z"]), hR = /* @__PURE__ */ ha.filter((a) => !dR.has(a));
function mR(a) {
  const l = [];
  return hR.forEach((r) => {
    const s = a.getValue(r);
    if (s !== void 0) {
      const u = s.get(), f = r.startsWith("scale") ? 1 : 0;
      if (u === f)
        return;
      l.push([r, u]), s.set(f);
    }
  }), l;
}
const pR = /* @__PURE__ */ new Set(["bottom", "right"]);
function C1(a, l, r, s, u, f) {
  const d = parseFloat(a);
  if (!isNaN(d))
    return d;
  const { min: h, max: g } = l()[r], b = g - h;
  return f === "border-box" ? b : b - parseFloat(s) - parseFloat(u);
}
const A1 = ({ transform: a }) => Rm(a, "x"), w1 = ({ transform: a }) => Rm(a, "y"), th = {
  // Dimensions
  width: ({ width: a, paddingLeft: l = "0", paddingRight: r = "0", boxSizing: s }, u) => C1(a, u, "x", l, r, s),
  height: ({ height: a, paddingTop: l = "0", paddingBottom: r = "0", boxSizing: s }, u) => C1(a, u, "y", l, r, s),
  top: ({ top: a }) => parseFloat(a),
  left: ({ left: a }) => parseFloat(a),
  bottom: ({ top: a }, l) => {
    const { y: r } = l();
    return parseFloat(a) + (r.max - r.min);
  },
  right: ({ left: a }, l) => {
    const { x: r } = l();
    return parseFloat(a) + (r.max - r.min);
  },
  // Transform, including translate longform names
  x: A1,
  y: w1,
  translateX: A1,
  translateY: w1
}, Yl = /* @__PURE__ */ new Set();
let Nh = !1, Oh = !1, Dh = !1;
function oS() {
  if (Oh) {
    const a = [], l = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
    Yl.forEach((u) => {
      u.needsMeasurement && (a.push(u), l.add(u.element), pR.has(u.name) && r.add(u.element));
    });
    const s = /* @__PURE__ */ new Map();
    r.forEach((u) => {
      const f = mR(u);
      f.length && (s.set(u, f), u.render());
    }), a.forEach((u) => u.measureInitialState()), l.forEach((u) => {
      u.render();
      const f = s.get(u);
      f && f.forEach(([d, h]) => {
        u.getValue(d)?.set(h);
      });
    }), a.forEach((u) => u.measureEndState()), a.forEach((u) => {
      u.suspendedScrollY !== void 0 && window.scrollTo(0, u.suspendedScrollY);
    });
  }
  Oh = !1, Nh = !1, Yl.forEach((a) => a.complete(Dh)), Yl.clear();
}
function uS() {
  Yl.forEach((a) => {
    a.readKeyframes(), a.needsMeasurement && (Oh = !0);
  });
}
function gR() {
  Dh = !0, uS(), oS(), Dh = !1;
}
function vR(a, l, r) {
  if (typeof a == "string") {
    if (_b(a) || jb(a))
      return parseFloat(a);
    if (!Qa.test(a) && Qa.test(r))
      return rS(l, r);
  }
  return a ?? void 0;
}
class cS {
  constructor(l, r, s, u, f, d = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...l], this.onComplete = r, this.name = s, this.motionValue = u, this.element = f, this.isAsync = d;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Yl.add(this), Nh || (Nh = !0, Pn.read(uS), Pn.resolveKeyframes(oS))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, name: r, element: s, motionValue: u } = this;
    if (l[0] === null) {
      const f = u?.get(), d = l[l.length - 1];
      if (f !== void 0)
        l[0] = f;
      else if (s && r) {
        const h = vR(s.readValue(r, d), r, d);
        h !== void 0 && (l[0] = h);
      }
      l[0] === void 0 && (l[0] = d), u && f === void 0 && u.set(l[0]);
    }
    sS(l);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(l = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, l), Yl.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Yl.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const rr = (a) => a.startsWith("--");
function fS(a, l, r) {
  rr(l) ? a.style.setProperty(l, r) : a.style[l] = r;
}
const yR = {};
function dS(a, l) {
  const r = /* @__PURE__ */ KA(a);
  return () => yR[l] ?? r();
}
const bR = /* @__PURE__ */ dS(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Nm = /* @__PURE__ */ dS(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Fi = ([a, l, r, s]) => `cubic-bezier(${a}, ${l}, ${r}, ${s})`, Mh = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Fi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Fi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Fi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Fi([0.33, 1.53, 0.69, 0.99])
};
function hS(a, l) {
  if (a)
    return typeof a == "function" ? Nm() ? Fb(a, l) : "ease-out" : /* @__PURE__ */ gm(a) ? Fi(a) : Array.isArray(a) ? a.map((r) => hS(r, l) || Mh.easeOut) : Mh[a];
}
function SR(a, l, r, { delay: s = 0, duration: u = 300, repeat: f = 0, repeatType: d = "loop", ease: h = "easeOut", times: g } = {}, b = void 0) {
  const y = {
    [l]: r
  };
  g && (y.offset = g);
  const p = hS(h, u);
  Array.isArray(p) && (y.easing = p);
  const x = {
    delay: s,
    duration: u,
    easing: Array.isArray(p) ? "linear" : p,
    fill: "both",
    iterations: f + 1,
    direction: d === "reverse" ? "alternate" : "normal"
  };
  return b && (x.pseudoElement = b), a.animate(y, x);
}
function Om(a) {
  return typeof a == "function" && "applyToOptions" in a;
}
function xR({ type: a, ...l }) {
  return Om(a) && Nm() ? a.applyToOptions(l) : (l.duration ?? (l.duration = 300), l.ease ?? (l.ease = "easeOut"), l);
}
class mS extends wm {
  constructor(l) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !l)
      return;
    const { element: r, name: s, keyframes: u, pseudoElement: f, allowFlatten: d = !1, finalKeyframe: h, onComplete: g } = l;
    this.isPseudoElement = !!f, this.allowFlatten = d, this.options = l;
    const b = xR(l);
    this.animation = SR(r, s, u, b, f), b.autoplay === !1 && this.animation.pause(), this.animation.onfinish = this.onFinish = () => {
      if (this.animation.onfinish = null, this.finishedTime = this.time, !f) {
        const y = gs(u, this.options, h, this.speed);
        this.updateMotionValue?.(y), fS(r, s, y), this.animation.cancel();
      }
      g?.(), this.notifyFinished();
    }, lS(this, l, b);
  }
  play() {
    this.isStopped || (this.manualStartTime = null, this.animation.onfinish = this.onFinish, this.animation.play(), this.state === "finished" && this.updateFinished());
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.isStopped || (this.animation.onfinish = this.onFinish), this.animation.finish?.();
  }
  cancel() {
    this.animation.onfinish = null;
    try {
      this.animation.cancel();
    } catch {
    }
  }
  stop() {
    this.isStopped || (this.isStopped = !0, !(this.state === "idle" || this.finishedTime !== null) && (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel()));
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * In this method, we commit styles back to the DOM before cancelling
   * the animation.
   *
   * This is designed to be overridden by NativeAnimationExtended, which
   * will create a renderless JS animation and sample it twice to calculate
   * its current value, "previous" value, and therefore allow
   * Motion to also correctly calculate velocity for any subsequent animation
   * while deferring the commit until the next animation frame.
   */
  commitStyles() {
    const l = this.options?.element;
    !this.isPseudoElement && l?.isConnected && this.animation.commitStyles?.();
  }
  get duration() {
    const l = this.animation.effect?.getComputedTiming?.().duration || 0;
    return /* @__PURE__ */ gn(Number(l));
  }
  get iterationDuration() {
    const { delay: l = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ gn(l);
  }
  get time() {
    return /* @__PURE__ */ gn(Number(this.animation.currentTime) || 0);
  }
  set time(l) {
    const r = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ vn(l), r && this.animation.pause();
  }
  /**
   * The playback speed of the animation.
   * 1 = normal speed, 2 = double speed, 0.5 = half speed.
   */
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(l) {
    l < 0 && (this.finishedTime = null), this.animation.playbackRate = l;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(l) {
    this.manualStartTime = this.animation.startTime = l;
  }
  /**
   * Attaches a timeline to the animation, for instance the `ScrollTimeline`.
   */
  attachTimeline({ timeline: l, onAttach: r, observe: s }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = this.onFinish = null, l && bR() ? (this.animation.timeline = l, r?.(this.animation), Cs) : s(this);
  }
}
const pS = {
  anticipate: Hb,
  backInOut: Lb,
  circInOut: Vb
};
function ER(a) {
  return a in pS;
}
function TR(a) {
  typeof a.ease == "string" && ER(a.ease) && (a.ease = pS[a.ease]);
}
const Nu = 10;
class CR extends mS {
  constructor(l) {
    TR(l), nS(l), super(l), l.startTime !== void 0 && l.autoplay !== !1 && (this.startTime = l.startTime), this.options = l;
  }
  /**
   * The animation's time now, in ms. Wall-clock rather than WAAPI's
   * currentTime while running, as under CPU load currentTime may not
   * reflect the actual elapsed time, causing incorrect sampling and
   * visual jumps.
   */
  elapsed() {
    return this.state === "running" ? (ot.now() - this.startTime) * this.speed : this.time * 1e3;
  }
  /**
   * The value at a time, from a renderless JS animation.
   */
  sample(l) {
    if (!this.sampler) {
      const { motionValue: r, onUpdate: s, onComplete: u, onPlay: f, onStop: d, element: h, ...g } = this.options;
      this.sampler = new vs({ ...g, autoplay: !1 }), this.sampler.stop();
    }
    return this.sampler.sample(Math.max(0, l)).value;
  }
  /**
   * The value now, as WAAPI doesn't set the motion value while it runs.
   */
  liveValue() {
    const { state: l } = this;
    if (l === "running" || l === "paused")
      return this.sample(this.elapsed());
  }
  /**
   * WAAPI doesn't natively have any interruption capabilities.
   *
   * Rather than read committed styles back out of the DOM, we can
   * sample a renderless JS animation twice to calculate its current
   * value, "previous" value, and therefore allow Motion to calculate
   * velocity for any subsequent animation.
   */
  updateMotionValue(l) {
    const { motionValue: r, element: s, name: u } = this.options;
    if (!r)
      return;
    if (l !== void 0) {
      r.set(l);
      return;
    }
    const { speed: f } = this, d = this.elapsed(), h = this.state === "running" && f ? ll(0, Nu, d) : 0, g = this.sample(d);
    s && u && fS(s, u, g), r.setWithVelocity(this.sample(d - h * Math.sign(f)), g, h / Math.abs(f || 1));
  }
}
const R1 = (a, l) => l === "zIndex" ? !1 : !!(typeof a == "number" || Array.isArray(a) || typeof a == "string" && // It's animatable if we have a string
(Qa.test(a) || a === "0") && // And it contains numbers and/or colors
!a.startsWith("url("));
function AR(a) {
  const l = a[0];
  if (a.length === 1)
    return !0;
  for (let r = 0; r < a.length; r++)
    if (a[r] !== l)
      return !0;
}
function wR(a, l, r, s) {
  const u = a[0];
  if (u === null)
    return !1;
  if (l === "display" || l === "visibility")
    return !0;
  const f = a[a.length - 1], d = R1(u, l), h = R1(f, l);
  return !d || !h ? !1 : AR(a) || (r === "spring" || Om(r)) && s;
}
function _h(a) {
  a.duration = 0, a.type = "keyframes";
}
const N1 = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
]), RR = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function NR(a) {
  for (let l = 0; l < a.length; l++)
    if (typeof a[l] == "string" && RR.test(a[l]))
      return !0;
  return !1;
}
const gS = ({ mixer: a, keyframes: l }) => a && typeof l[0] != "number" && l.some((r, s) => s && a(l[s - 1], r)), O1 = /* @__PURE__ */ new Set([
  "color",
  "backgroundColor",
  "outlineColor",
  "fill",
  "stroke",
  "borderColor",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor"
]), vS = () => !da.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function OR(a) {
  const { motionValue: l, name: r, repeatDelay: s, repeatType: u, damping: f, type: d, keyframes: h } = a;
  if (!r || !(N1.has(r) || O1.has(r)))
    return !1;
  const g = l?.owner?.current;
  if (!(g instanceof HTMLElement) && !(g instanceof SVGElement))
    return !1;
  const { onUpdate: b, transformTemplate: y } = l.owner.getProps();
  return vS() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (N1.has(r) || O1.has(r) && NR(h)) && (r !== "transform" || !y) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !b && !s && u !== "mirror" && f !== 0 && d !== "inertia" && !gS(a);
}
const ys = (a, l) => l && typeof a == "number" ? l.transform(a) : a, DR = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
};
ha.length;
const D1 = {}, jh = (a, l, r = ys(l, iS[a])) => (D1[a] || (D1[a] = (DR[a] || a) + "(")) + r + ")", zh = (a, l) => (typeof l == "number" ? l : parseFloat(l)) === (a.startsWith("scale") ? 1 : 0), Ou = /* @__PURE__ */ new WeakMap(), MR = 200, yS = 1e-3, _R = 0.1, jR = 1e-3, zR = 100, UR = (a) => /^(linear|ease(In|Out|InOut))$/.test(a), M1 = (a, l) => Math.abs(a - l) <= yS, nh = (a, l) => a - l, _1 = (a, l, r) => Yu(Array(r + 1)).map((s) => Zl(a, l, s)), vu = (a) => a.motionValue.owner, yu = (a) => Ou.get(a), j1 = ({ state: a }) => a === "idle" || a === "finished", Qi = (a, l) => a.latestValues ? a.latestValues[l] : a.getValue(l)?.get(), BR = ({ name: a, motionValue: l }) => a && ha.includes(a) && l?.owner?.current instanceof HTMLElement && vS() && Nm();
function LR(a) {
  const l = vu(a), { onUpdate: r, transformTemplate: s } = l.getProps();
  return (
    /**
     * A handoff from an optimised appear animation is already running
     * on its own WAAPI animation. onUpdate needs every value, every
     * frame.
     */
    !a.isHandoff && !r && !a.hasOnUpdate && /**
     * transformTemplate could output anything.
     */
    !s && a.type !== "inertia" && /**
     * A literal transform, or pathRotation, replaces or adds to the
     * transform we'd build. styleEffect builds its own as "none".
     */
    (Qi(l, "transform") || "none") === "none" && !Qi(l, "pathRotation") && /**
     * Layout animations write transform every frame.
     */
    !l.projection?.isProjecting() && /**
     * A mixer that blends these values makes them every frame. It's
     * asked last, as it's user code.
     */
    !gS(a)
  );
}
class HR extends vs {
  constructor(l) {
    const r = vu(l).current, { driver: s = $b } = l;
    let u;
    const f = LR(l);
    l.driver = (h) => {
      const g = s(h);
      return {
        js: g,
        now: g.now,
        start: (b = !0) => {
          const y = yu(r);
          !y || y.isJS ? g.start(b) : y.schedule(!1, !b);
        },
        stop: () => {
          g.stop();
          const b = yu(r);
          b && !b.isFinishing && b.release(u);
        }
      };
    }, super(l), u = this, this.canAccelerate = f;
    const { stop: d } = this;
    this.stop = () => {
      this.isAccelerated() && this.sync(), d();
    };
  }
  get group() {
    return yu(vu(this.options).current);
  }
  get js() {
    return this.driver?.js;
  }
  get name() {
    return this.options.name;
  }
  /**
   * When this stops moving, or, if it repeats forever, when it starts
   * repeating, and how long each repeat takes. Held (paused, or at
   * speed 0) animations never stop moving.
   */
  timing() {
    const { startTime: l, speed: r, totalDuration: s } = this, { delay: u = 0, repeatType: f } = this.options;
    return this.holdTime !== null ? [1 / 0, 0] : s === 1 / 0 ? [
      l + u / r,
      this.resolvedDuration * (f === "loop" ? 1 : 2) / r || 1
    ] : [l + (u + s) / r, 0];
  }
  /**
   * Whether this is running, or paused, on the compositor.
   */
  isAccelerated() {
    const { group: l, state: r } = this;
    return l?.tracks.has(this) && !l.isJS && this.canAccelerate && (r === "running" || r === "paused");
  }
  /**
   * The value now, while this runs on the compositor and so doesn't
   * set its motion value every frame.
   */
  liveValue() {
    return this.isAccelerated() ? this.sampleAt(ot.now()) : void 0;
  }
  /**
   * If this is a two-keyframe tween whose easing WAAPI runs exactly,
   * when it starts and stops moving, and that easing.
   */
  tween() {
    const { keyframes: l, type: r, ease: s, times: u, repeat: f, delay: d = 0 } = this.options, h = /* @__PURE__ */ gm(s) ? Fi(s) : UR(s) && Mh[s];
    if (h && !f && !u && l.length === 2 && r === Ia && this.holdTime === null) {
      const g = this.startTime + d / this.speed;
      return [g, g + this.resolvedDuration / this.speed, h];
    }
  }
  /**
   * The timestamps between two timestamps where this reaches a
   * keyframe or starts a repeat, where it can turn or jump.
   */
  boundaries(l, r) {
    const { startTime: s, speed: u, resolvedDuration: f, options: d } = this, { delay: h = 0, repeat: g = 0, repeatDelay: b = 0, repeatType: y, times: p, keyframes: x, type: T } = d, w = (T || Ia) === Ia ? p || Yu(x) : [0, 1], A = s + h / u, C = [];
    if (this.holdTime !== null || !(f > 0))
      return C;
    for (let D = Math.max(0, Math.floor((l - A) * u / f)); D <= g; D++) {
      const O = A + D * f / u;
      if (O > r)
        break;
      for (const M of w) {
        const j = O + (D % 2 && y && y !== "loop" ? 1 - M : M) * (f - b) / u;
        j > l && j < r && C.push(j);
      }
    }
    return C;
  }
  /**
   * The value at a timestamp, as a number.
   */
  numberAt(l) {
    return parseFloat(this.sampleAt(l, !0));
  }
  /**
   * Write the current value, and velocity, to the motion value.
   */
  sync() {
    const l = ot.now();
    this.options.motionValue.setWithVelocity(this.sampleAt(l - Nu, !0), this.sampleAt(l, !0), Nu);
  }
  play() {
    this.isStopped || ((this.group || VR(vu(this.options))).tracks.add(this), super.play());
  }
  pause() {
    super.pause(), this.isAccelerated() && (this.sync(), this.group.schedule(!1));
  }
  /**
   * JSAnimation finishes on its next tick, which only happens once the
   * group is on the main thread, so finish now. That includes an
   * animation that can't be accelerated but reached its end before the
   * group could move there.
   */
  complete() {
    super.complete();
    const { group: l } = this;
    l && !l.isJS && this.tick(ot.now());
  }
  /**
   * Without a tick to rebase it, a held time still includes the delay,
   * so take it off here, as a JS animation does on its next tick.
   */
  get time() {
    return this.isAccelerated() ? /* @__PURE__ */ gn(ll(0, this.totalDuration, this.at(ot.now()) - (this.options.delay || 0))) : super.time;
  }
  /**
   * A JS animation sets its motion value from a seek on its next tick.
   * This doesn't tick, so set it now, rather than leave it to be set
   * when this next stops.
   */
  set time(l) {
    super.time = l, this.isAccelerated() && this.sync();
  }
  /**
   * Scroll timelines set time every frame, so run these on the main
   * thread.
   */
  attachTimeline(l) {
    return this.canAccelerate = !1, this.group?.demote(!0), super.attachTimeline(l);
  }
}
function VR(a) {
  const l = a.current, r = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
  let u = {}, f = [], d = /* @__PURE__ */ new Map(), h = [], g = !1, b = !1, y = !1, p = !1, x = -1 / 0;
  const T = (B) => {
    for (const q of r)
      if (q.name === B)
        return !0;
  }, w = (B, q) => {
    const G = {};
    for (const $ of B === void 0 ? ha : f) {
      const F = s.get($), ne = B === void 0 ? Qi(a, $) : F ? F.sampleAt(q > B && !F.timing()[1] ? q : B) : u[$];
      ne !== void 0 && (G[$] = ne);
    }
    return G;
  }, A = (B, q) => {
    let G = "";
    for (const $ in B) {
      const F = B[$];
      (!q || !zh($, F)) && (G += jh($, F) + " ");
    }
    return (q ? G.trim() : G) || "none";
  }, C = (B, q) => A(w(B, q)), D = (B = w()) => {
    l.style.transform = A(B, !0);
  }, O = (B) => {
    B.onfinish = B.oncancel = null, B.cancel();
  }, M = (B = !0) => {
    B && D(), h.forEach(({ animation: q }) => O(q)), h = [];
  }, j = (B, q) => new Animation(new KeyframeEffect(l, B, q)), P = (B, q, G = 1 / 0) => {
    const $ = { animation: B, offset: q, end: G };
    B.startTime = ot.now() + q, G < 1 / 0 && (B.onfinish = () => {
      $.isDone = !0, h.some((F) => F.end === 1 / 0) && (O(B), h = h.filter((F) => F !== $)), ae.schedule(!1);
    }), B.oncancel = () => h.includes($) && ae.demote(), h.push($);
  }, K = (B, q, G) => {
    const $ = (ne, ve) => Math.abs(B(ve) - B(ne)), F = $(q, G);
    for (; G - q > 0.01; ) {
      const ne = (q + G) / 2;
      $(q, ne) > $(ne, G) ? G = ne : q = ne;
    }
    return $(q, G) > F / 2 ? [q, G] : [];
  }, z = (B, q, G, $) => {
    const F = Math.min(MR, Math.max(2, Math.ceil((G - q) / Nu)));
    if ($.length * 4 > F)
      return;
    const ne = _1(q, G, F).concat($).sort(nh), ve = (J) => /* @__PURE__ */ hs(q, G, J);
    let ye, R;
    for (const J of B) {
      const de = J.numberAt(q), he = ne.map((Ge) => J.numberAt(Ge) - de), be = he[he.length - 1], re = he.some((Ge) => Math.abs(Ge) * yS > Math.abs(be)) ? 0 : be, pe = he.map((Ge) => re ? Ge / re : Ge);
      if (re && !ye)
        ye = pe, R = (Ge) => (J.numberAt(Ge) - de) / re;
      else if (pe.some((Ge, Pt) => !M1(Ge, re && ye[Pt])))
        return;
    }
    if (!ye || ye.every((J, de) => M1(J, ve(ne[de]))))
      return "linear";
    const X = [], W = (J, de = R(J)) => X.push(Th(de) + " " + Th(ve(J) * 100) + "%");
    return ye.forEach((J, de) => {
      de && Math.abs(J - ye[de - 1]) > 0.2 && K(R, ne[de - 1], ne[de]).forEach((he) => W(he)), W(ne[de], J);
    }), "linear(" + X + ")";
  }, Z = (B, q, G, $) => {
    const F = [q], ne = (X, W) => B.every((J) => !(Math.abs(J.numberAt((X + W) / 2) - (J.numberAt(X) + J.numberAt(W)) / 2) > (J.name.startsWith("scale") ? jR : _R))), ve = (X, W, J) => {
      if (W - X < 1 || ne(X, W))
        F.push(W);
      else if (J < 4)
        ve(X, (X + W) / 2, J + 1), ve((X + W) / 2, W, J + 1);
      else {
        for (const de of B)
          F.push(...K((he) => de.numberAt(he), X, W));
        F.push(W);
      }
    }, ye = _1(q, G, Math.ceil((G - q) / 100));
    for (const X of $)
      ye.push(X, Math.min(X + 0.01, G));
    let R = q;
    for (const X of ye.sort(nh))
      X > R && ve(R, X, 0), R = X;
    return F.sort(nh);
  }, le = (B) => {
    let q;
    for (const G of B) {
      const $ = G.tween();
      if (!$ || q?.some((F, ne) => ne < 2 ? Math.abs($[ne] - F) > 1 : $[ne] !== F))
        return;
      q = $;
    }
    return q;
  }, ee = (B, q, G, $, F = { fill: "both" }, ne) => {
    const ve = B.flatMap((J) => J.boundaries(q, G)), ye = $ || z(B, q, G, ve), R = ye ? [q, G] : Z(B, q, G, ve), X = R.map((J) => C(J, ne));
    let W = { transform: X };
    return ye || (W.offset = R.map((J) => /* @__PURE__ */ hs(q, G, J))), X.every((J) => J === X[0]) && (D(w(q, ne)), W = null), j(W, {
      ...F,
      duration: G - q,
      easing: ye || "linear"
    });
  }, se = (B) => {
    let q = B, G = 0, $ = 0;
    const F = [], ne = [], ve = /* @__PURE__ */ new Set();
    s.clear(), d = /* @__PURE__ */ new Map();
    for (const R of r) {
      s.set(R.name, R);
      const [X, W] = R.timing(), J = X === 1 / 0;
      if (d.set(R, [R.at(B), R.speed, J]), J) {
        R.sync();
        continue;
      }
      if (R.speed < 0)
        return;
      if (W) {
        if (G) {
          const de = (X - $) / W;
          if (Math.abs(W - G) > 1 || Math.abs(de - Math.round(de)) * G > 1)
            return;
        } else
          G = W, $ = X;
        ne.push(R);
      } else
        ve.add(X);
      F.push(R), q = Math.max(q, X);
    }
    u = {}, f = ha.filter((R) => {
      if (s.has(R))
        return !0;
      const X = u[R] = Qi(a, R);
      return X !== void 0 && !zh(R, X);
    }), M(!1);
    const ye = !G && le(F);
    try {
      if (ye && ye[1] > B) {
        const [R, X, W] = ye;
        P(ee(F, R, X, W), R - B, X - R);
      } else q > B && (P(ee(F, B, q), 0, q - B), ve.forEach((R) => R < q - 1 && P(j(null, { duration: R - B }), 0, R - B)));
      if (G) {
        const R = $ + Math.floor((q - $) / G) * G;
        P(ee(ne, R, R + G, void 0, {
          iterations: 1 / 0,
          iterationStart: (q - R) / G,
          /**
           * It must not fill backwards over the finite part
           * that runs before it.
           */
          fill: "forwards"
        }, q), q - B);
      }
    } catch {
      return;
    }
    return h.length || M(), !0;
  }, te = (B) => {
    let q, G = 0;
    for (const $ of r) {
      const F = d.get($);
      if (!F)
        return !1;
      const [ne, ve, ye] = F, R = $.at(B), X = $.timing()[0] === 1 / 0;
      if (ye) {
        if (X && R === ne)
          continue;
        return !1;
      }
      const W = (R - ne) / ve, J = X ? 0 : $.speed / ve;
      if (q === void 0)
        q = W, G = J;
      else if (Math.abs(W - q) > 1 || J !== G)
        return !1;
    }
    if (q === void 0)
      return !0;
    if (!h.length)
      return !1;
    for (const { offset: $, end: F, isDone: ne } of h) {
      const ve = q - $;
      if (F < 1 / 0 && (ne ? ve < F - 1 : ve < 0 || ve >= F))
        return !1;
    }
    for (const { animation: $, offset: F, isDone: ne } of h) {
      if (ne)
        continue;
      const ve = q - F;
      G && $.updatePlaybackRate && $.playState === "running" && Math.abs(Number($.currentTime) - ve) < 20 ? $.playbackRate !== G && $.updatePlaybackRate(G) : G ? ($.playbackRate = G, $.startTime = B - ve / G) : ($.startTime = null, $.currentTime = ve);
    }
    return !0;
  }, ue = () => r.size ? !1 : (y = !0, yu(l) === ae && Ou.delete(l), ae.isJS || M(), !0), me = () => {
    const B = ot.now();
    if (ae.isJS || (ae.isFinishing = !0, r.forEach(($) => {
      const [F, ne] = $.timing();
      $.state === "running" && $.speed > 0 && !ne && F <= B + 1 && ($.complete(), u[$.name] = Qi(a, $.name), d.has($) || (g = !0));
    }), ae.isFinishing = !1), b = !1, y || (r.forEach(($) => j1($) && r.delete($)), ue()))
      return;
    for (const $ of r)
      if (!$.canAccelerate)
        return ae.demote(!0);
    ae.isJS && (ae.isJS = !1, g = !0, r.forEach(($) => $.js?.stop()));
    const q = g, G = p;
    if (g = p = !1, q || !te(B)) {
      if (G) {
        if (B - x < zR)
          return ae.demote();
        x = B;
      }
      if (!se(B))
        return ae.demote();
    }
  }, ae = {
    tracks: r,
    isJS: !1,
    isFinishing: !1,
    schedule(B, q) {
      y || (g || (g = B), p || (p = !!q), b || (b = !0, Wa.isProcessing ? Pn.render(me, !1, !0) : queueMicrotask(me)));
    },
    /**
     * End the group now, rather than when it next builds, so the
     * element's transform is the caller's again as soon as its last
     * animation is stopped.
     */
    release(B) {
      j1(B) && r.delete(B), ue() || ae.schedule(!0);
    },
    /**
     * An outside write. Rebuild once, but if it keeps happening, move
     * to the main thread.
     */
    check() {
      if (!ae.isJS) {
        for (const B in u)
          if (Qi(a, B) !== u[B] && !T(B))
            return ae.schedule(!0, !0);
      }
    },
    demote(B) {
      if (!(ae.isJS || y))
        return r.forEach((q) => {
          q.isAccelerated() && q.sync(), B || (q.canAccelerate = !1);
        }), ae.isJS = !0, d = /* @__PURE__ */ new Map(), M(), r.forEach((q) => q.state === "running" && q.js?.start()), !0;
    }
  };
  return Ou.set(l, ae), ae;
}
class qR extends wm {
  constructor(l) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = ot.now();
    const { keyframes: r, name: s, motionValue: u, element: f } = l, d = l;
    d.autoplay ?? (d.autoplay = !0), d.delay ?? (d.delay = 0), d.type ?? (d.type = "keyframes"), d.repeat ?? (d.repeat = 0), d.repeatDelay ?? (d.repeatDelay = 0), d.repeatType ?? (d.repeatType = "loop");
    const h = f?.KeyframeResolver || cS;
    this.keyframeResolver = new h(r, (g, b, y) => this.onKeyframesResolved(g, b, d, !y), s, u, f), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(l, r, s, u) {
    this.keyframeResolver = void 0;
    const { name: f, type: d, velocity: h, delay: g, isHandoff: b, onUpdate: y } = s;
    this.resolvedAt = ot.now();
    const p = wR(l, f, d, h);
    p || ((da.instantAnimations || !g) && y?.(gs(l, s, r)), l[0] = l[l.length - 1], _h(s), s.repeat = 0);
    const { onComplete: x } = s;
    s.finalKeyframe = r, s.keyframes = l, s.onComplete = () => {
      x?.(), this.notifyFinished();
    };
    const T = p && !b && OR(s), w = !T && BR(s);
    u && (T || w || this.resolvedAt !== this.createdAt) && (s.startTime ?? (s.startTime = aS(this.createdAt, this.resolvedAt)));
    let A;
    if (T) {
      s.element = s.motionValue?.owner?.current;
      try {
        A = new CR(s);
      } catch {
        A = new vs(s);
      }
    } else w ? A = new HR(s) : A = new vs(s);
    this.pendingTimeline && (this.stopTimeline = A.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = A;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(l, r) {
    return this.finished.finally(l).then(() => {
    });
  }
  /**
   * The value now, if the animation runs on the compositor.
   */
  liveValue() {
    return this._animation?.liveValue?.();
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), gR()), this._animation;
  }
  get duration() {
    return this.animation.duration;
  }
  get iterationDuration() {
    return this.animation.iterationDuration;
  }
  get time() {
    return this.animation.time;
  }
  set time(l) {
    this.animation.time = l;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(l) {
    this.animation.speed = l;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(l) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(l) : this.pendingTimeline = l, () => this.stop();
  }
  play() {
    this.animation.play();
  }
  pause() {
    this.animation.pause();
  }
  complete() {
    this.animation.complete();
  }
  cancel() {
    this._animation?.cancel(), this.keyframeResolver?.cancel();
  }
}
class YR {
  constructor(l) {
    this.stop = () => this.runAll("stop"), this.animations = l.filter(Boolean);
  }
  get finished() {
    return Promise.all(this.animations.map((l) => l.finished));
  }
  /**
   * TODO: Filter out cancelled or stopped animations before returning
   */
  getAll(l) {
    return this.animations[0][l];
  }
  setAll(l, r) {
    for (let s = 0; s < this.animations.length; s++)
      this.animations[s][l] = r;
  }
  attachTimeline(l) {
    const r = this.animations.map((s) => s.attachTimeline(l));
    return () => {
      r.forEach((s, u) => {
        s && s(), this.animations[u].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  set time(l) {
    this.setAll("time", l);
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(l) {
    this.setAll("speed", l);
  }
  get state() {
    return this.getAll("state");
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    return z1(this.animations, "duration");
  }
  get iterationDuration() {
    return z1(this.animations, "iterationDuration");
  }
  runAll(l) {
    this.animations.forEach((r) => r[l]());
  }
  play() {
    this.runAll("play");
  }
  pause() {
    this.runAll("pause");
  }
  cancel() {
    this.runAll("cancel");
  }
  complete() {
    this.runAll("complete");
  }
}
function z1(a, l) {
  let r = 0;
  for (let s = 0; s < a.length; s++) {
    const u = a[s][l];
    u !== null && u > r && (r = u);
  }
  return r;
}
class Uh extends YR {
  then(l, r) {
    return this.finished.finally(l).then(() => {
    });
  }
}
const U1 = /* @__PURE__ */ new WeakMap(), PR = (a, l = "") => `${a}:${l}`;
function kR(a) {
  let l = U1.get(a);
  return l || (l = /* @__PURE__ */ new Map(), U1.set(a, l)), l;
}
const B1 = 30, GR = (a) => !isNaN(parseFloat(a));
class cs {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(l, r = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (s) => {
      const u = ot.now();
      if (this.updatedAt !== u && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(s), this.current !== this.prev && (this.dirty(), this.dependents))
        for (const f of this.dependents)
          f.dirty();
    }, this.hasAnimated = !1, this.setCurrent(l), this.owner = r.owner;
  }
  setCurrent(l) {
    this.current = l, this.updatedAt = ot.now(), this.canTrackVelocity === null && l !== void 0 && (this.canTrackVelocity = GR(this.current));
  }
  setPrevFrameValue(l = this.current) {
    this.prevFrameValue = l, this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(l) {
    return this.on("change", l);
  }
  on(l, r) {
    var s;
    return l === "change" ? this.onChangeSubscribe(r) : ((s = this.events)[l] || (s[l] = new s1())).add(r);
  }
  onChangeSubscribe(l) {
    const { events: r } = this;
    return !r.change && !this.changeSubscriber ? this.changeSubscriber = l : (r.change || (r.change = new s1(), r.change.add(this.changeSubscriber), this.changeSubscriber = void 0), r.change.add(l)), () => {
      this.changeSubscriber === l ? this.changeSubscriber = void 0 : r.change?.remove(l), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    Pn.read(() => {
      !this.changeSubscriber && !this.events.change?.getSize() && this.stop();
    });
  }
  clearListeners() {
    this.changeSubscriber = void 0;
    for (const l in this.events)
      this.events[l].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(l, r) {
    this.passiveEffect = l, this.stopPassiveEffect = r;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(l) {
    this.passiveEffect ? this.passiveEffect(l, this.updateAndNotify) : this.updateAndNotify(l);
  }
  setWithVelocity(l, r, s) {
    this.set(r), this.prev = void 0, this.prevFrameValue = l, this.prevUpdatedAt = this.updatedAt - s;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(l, r = !0) {
    r && (this.updatedAt = ot.now(), this.stop()), this.updateAndNotify(l), this.prev = l, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
  }
  dirty() {
    const { current: l, changeSubscriber: r } = this;
    r ? r(l) : this.events.change?.notify(l);
  }
  addDependent(l) {
    (this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(l);
  }
  removeDependent(l) {
    this.dependents?.delete(l);
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    const l = this.animation?.liveValue?.();
    return l === void 0 ? this.current : l;
  }
  /**
   * The value as last set. Unlike get(), this doesn't read an animation
   * running on the compositor, which renders the value itself.
   */
  getCurrent() {
    return this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const l = ot.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || l - this.updatedAt > B1)
      return 0;
    const r = Math.min(this.updatedAt - this.prevUpdatedAt, B1);
    return /* @__PURE__ */ zb(parseFloat(this.current) - parseFloat(this.prevFrameValue), r);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   */
  start(l) {
    return this.stop(), new Promise((r) => {
      this.hasAnimated = !0;
      let s = !1, u;
      u = l(() => {
        s = !0, this.events.animationComplete?.notify(), this.animation === u && (this.animation = void 0), r();
      }), s || (this.animation = u), this.events.animationStart?.notify();
    });
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    this.animation && (this.animation.stop(), this.events.animationCancel?.notify()), this.animation = void 0;
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    this.dependents?.clear(), this.events.destroy?.notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect?.();
  }
}
function Pu(a, l) {
  return new cs(a, l);
}
function bS(a, l) {
  if (a?.inherit && l) {
    const { inherit: r, ...s } = a;
    return { ...l, ...s };
  }
  return a;
}
function SS(a, l) {
  const r = a?.[l] ?? a?.default ?? a;
  return r !== a ? bS(r, a) : r;
}
const XR = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, KR = (a) => ({
  type: "spring",
  stiffness: 550,
  damping: a === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), ZR = {
  type: "keyframes",
  duration: 0.8
}, $R = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, FR = (a, { keyframes: l }) => l.length > 2 ? ZR : ar.has(a) ? a.startsWith("scale") ? KR(l[1]) : XR : $R, QR = /* @__PURE__ */ new Set([
  "when",
  "delay",
  "delayChildren",
  "staggerChildren",
  "staggerDirection",
  "repeat",
  "repeatType",
  "repeatDelay",
  "from",
  "elapsed",
  "out",
  "mixer"
]);
function IR(a) {
  for (const l in a)
    if (!QR.has(l))
      return !0;
  return !1;
}
const xS = (a, l, r, s = {}, u, f) => (d) => {
  const h = SS(s, a) || {}, g = h.delay || s.delay || 0;
  let { elapsed: b = 0 } = s;
  b = b - /* @__PURE__ */ vn(g);
  const y = {
    keyframes: Array.isArray(r) ? r : [null, r],
    ease: "easeOut",
    velocity: l.getVelocity(),
    ...h,
    delay: -b,
    onUpdate: (x) => {
      l.set(x), h.onUpdate && h.onUpdate(x);
    },
    onComplete: () => {
      d(), h.onComplete && h.onComplete();
    },
    name: a,
    motionValue: l,
    element: u,
    hasOnUpdate: !!h.onUpdate
  };
  IR(h) || Object.assign(y, FR(a, y)), y.duration && (y.duration = /* @__PURE__ */ vn(y.duration)), y.repeatDelay && (y.repeatDelay = /* @__PURE__ */ vn(y.repeatDelay)), y.from !== void 0 && (y.keyframes[0] = y.from);
  let p = !1;
  if ((y.type === !1 || y.duration === 0 && !y.repeatDelay) && (_h(y), y.delay === 0 && (p = !0)), (da.instantAnimations || da.skipAnimations || u?.shouldSkipAnimations || h.skipAnimations) && (p = !0, _h(y), y.delay = 0), y.allowFlatten = !h.type && !h.ease, p && l.get() !== void 0) {
    const x = gs(y.keyframes, h);
    if (x !== void 0) {
      Pn.update(() => {
        y.onUpdate(x), y.onComplete();
      });
      return;
    }
  }
  return h.isSync ? new vs(y) : new qR(y);
}, JR = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function WR(a) {
  const l = JR.exec(a);
  if (!l)
    return [,];
  const [, r, s, u] = l;
  return [`--${r ?? s}`, u];
}
function ES(a, l, r = 1) {
  const [s, u] = WR(a);
  if (!s)
    return;
  const f = window.getComputedStyle(l).getPropertyValue(s);
  if (f) {
    const d = f.trim();
    return _b(d) ? parseFloat(d) : d;
  }
  return vm(u) ? ES(u, l, r + 1) : u;
}
const TS = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...ha
]), Dm = (a) => !!(a && a.getVelocity), eN = {
  test: (a) => a === "auto",
  parse: (a) => a
}, tN = (a) => (l) => l.test(a), nN = [ir, fe, Ji, sa, ow, sw, eN], L1 = (a) => nN.find(tN(a));
function aN(a) {
  return typeof a == "number" ? a === 0 : a !== null ? a === "none" || a === "0" || jb(a) : !0;
}
const lN = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function iN(a, l, r) {
  let s = 0, u;
  for (; s < a.length && !u; ) {
    const f = a[s];
    typeof f == "string" && !lN.has(f) && mw(f) && (u = a[s]), s++;
  }
  if (u && r)
    for (const f of l)
      a[f] !== u && (a[f] = rS(r, u));
}
class rN extends cS {
  constructor() {
    super(...arguments), this.isAsync = !0;
  }
  /**
   * Keyframes that don't need reading from the DOM, or measuring,
   * resolve straight away rather than in the frame loop's batched read.
   */
  scheduleResolve() {
    if (this.canReadNow() && (this.readKeyframes(), !this.needsMeasurement))
      return this.complete();
    super.scheduleResolve();
  }
  canReadNow() {
    const { unresolvedKeyframes: l, element: r, motionValue: s } = this, u = l[0] ?? s?.get();
    if (!r?.current || u === void 0)
      return !1;
    for (let f = 0; f < l.length; f++)
      if (Fd(f ? l[f] : u))
        return !1;
    return !0;
  }
  readKeyframes() {
    const { unresolvedKeyframes: l, element: r, name: s } = this;
    if (!r?.current)
      return;
    super.readKeyframes();
    for (let y = 0; y < l.length; y++) {
      let p = l[y];
      if (typeof p == "string" && (p = p.trim(), vm(p))) {
        const x = ES(p, r.current);
        x !== void 0 && (l[y] = x), y === l.length - 1 && (this.finalKeyframe = p);
      }
    }
    if (this.resolveNoneKeyframes(), !TS.has(s) || l.length !== 2)
      return;
    const [u, f] = l;
    if (typeof u == "number" && typeof f == "number")
      return;
    const d = L1(u), h = L1(f), g = Fd(u), b = Fd(f);
    if (g !== b && th[s]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== h)
      if (T1(d) && T1(h))
        for (let y = 0; y < l.length; y++) {
          const p = l[y];
          typeof p == "string" && (l[y] = parseFloat(p));
        }
      else th[s] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: l, name: r } = this, s = [];
    for (let u = 0; u < l.length; u++)
      (l[u] === null || aN(l[u])) && s.push(u);
    s.length && iN(l, s, r);
  }
  measure() {
    const { element: l, name: r } = this;
    return th[r](window.getComputedStyle(l.current), () => l.measureViewportBox());
  }
  measureInitialState() {
    const { element: l, unresolvedKeyframes: r, name: s } = this;
    if (!l?.current)
      return;
    s === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), r[0] = this.measuredOrigin;
    const u = r[r.length - 1];
    u !== void 0 && this.motionValue?.jump(u, !1);
  }
  measureEndState() {
    const { element: l, unresolvedKeyframes: r } = this;
    if (!l?.current)
      return;
    this.motionValue?.jump(this.measuredOrigin, !1);
    const s = r.length - 1, u = r[s];
    r[s] = this.measure(), u !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = u), this.resolveNoneKeyframes();
  }
}
const sN = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], oN = /* @__PURE__ */ new Set([
  // Border props
  "borderWidth",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderRadius",
  ...sN,
  // Positioning props
  "width",
  "maxWidth",
  "height",
  "maxHeight",
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "insetBlock",
  "insetBlockStart",
  "insetBlockEnd",
  "insetInline",
  "insetInlineStart",
  "insetInlineEnd",
  // Spacing props
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingBlock",
  "paddingBlockStart",
  "paddingBlockEnd",
  "paddingInline",
  "paddingInlineStart",
  "paddingInlineEnd",
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginBlock",
  "marginBlockStart",
  "marginBlockEnd",
  "marginInline",
  "marginInlineStart",
  "marginInlineEnd",
  // Typography
  "fontSize",
  // Misc
  "backgroundPositionX",
  "backgroundPositionY"
]);
function uN(a, l) {
  for (let r = 0; r < a.length; r++)
    typeof a[r] == "number" && oN.has(l) && (a[r] = a[r] + "px");
}
const Mm = [];
function cN(a) {
  CS(a), Mm.unshift(a);
}
function CS(a) {
  qu(Mm, a);
}
function fN(a) {
  return Mm.find((l) => l.test(a));
}
function AS(a, l, r = {}, s) {
  const u = [], { velocity: f, path: d } = r, h = r.reduceMotion ?? s?.shouldReduceMotion;
  d?.animateValues && s && (l = { ...l }, d.animateValues(a, l, r, 0, u));
  for (const b in l) {
    if (b === "transition" || b === "transitionEnd")
      continue;
    const y = l[b];
    if (y === void 0)
      continue;
    const p = a(b), x = p.get();
    if (x !== void 0 && !p.isAnimating() && !Array.isArray(y) && y === x && !f) {
      Pn.update(() => p.set(y));
      continue;
    }
    p.start(xS(b, p, y, h && TS.has(b) ? { type: !1 } : r, s)), p.animation && u.push(p.animation);
  }
  const { transitionEnd: g } = l;
  if (g) {
    const b = () => Pn.update(() => {
      for (const y in g)
        a(y).set(g[y]);
    });
    u.length ? Promise.all(u).then(b) : b();
  }
  return u;
}
function wS(a, l, r, s, u) {
  return AS((f) => {
    let d = a.get(l, f);
    if (!d) {
      let h;
      if (!u) {
        const g = r[f];
        h = dN(g) ?? a.read(l, f, g);
      }
      d = Pu(h, { owner: u }), a(l, { [f]: d });
    }
    return d;
  }, r, s, u);
}
function dN(a) {
  const l = Array.isArray(a) ? a[0] : void 0;
  return l === null ? void 0 : l;
}
function RS(a) {
  return cm(a) && "offsetHeight" in a && !("ownerSVGElement" in a);
}
function _m(a) {
  return cm(a) && "ownerSVGElement" in a;
}
const Vl = {};
function NS(a, l, r) {
  if (a == null)
    return [];
  if (a instanceof EventTarget)
    return [a];
  if (typeof a == "string") {
    const s = l ? l.current : Vl.current?.root || document, u = r?.[a] ?? s.querySelectorAll(a);
    return u ? Array.from(u) : [];
  }
  return Array.from(a).filter((s) => s != null);
}
class hN {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(l = Pn.render) {
    this.step = l, this.values = /* @__PURE__ */ new Map(), this.pending = [], this.numPending = 0, this.flush = () => {
      const { pending: r, numPending: s } = this;
      this.numPending = 0;
      for (let u = 0; u < s; u++)
        r[u]();
    };
  }
  /**
   * @param render - Writes the value to the subject. Renders read the
   * motion value directly rather than a cached copy, so there is one
   * place a value lives.
   * @param computed - A value already in this state (e.g. `transform`)
   * whose render should run whenever `value` changes.
   */
  set(l, r, s, u) {
    if (this.values.get(l)?.onRemove(), u)
      for (const g of this.values.values())
        g.value === u && (s = g.render);
    const f = () => s && this.schedule(s);
    r.get() !== void 0 && f();
    const d = r.on("change", f), h = () => {
      d(), s && !u && this.cancel(s), this.values.get(l)?.onRemove === h && this.values.delete(l);
    };
    return this.values.set(l, {
      value: r,
      render: u ? void 0 : s,
      onRemove: h
    }), h;
  }
  get(l) {
    return this.values.get(l)?.value;
  }
  /**
   * Detach every value from this state and return them, so another
   * renderer can take them over. The state stays cached by its effect,
   * so the bound transforms are reset too rather than leaking into
   * values bound later.
   */
  release() {
    const l = /* @__PURE__ */ new Map();
    return this.values.forEach((r, s) => {
      l.set(s, r.value), r.onRemove();
    }), this.transformKeys = this.transformValues = void 0, l;
  }
  schedule(l) {
    const { pending: r, numPending: s } = this;
    for (let u = 0; u < s; u++)
      if (r[u] === l)
        return;
    s || this.step(this.flush), r[this.numPending++] = l;
  }
  cancel(l) {
    const { pending: r } = this;
    for (let s = 0; s < this.numPending; s++)
      if (r[s] === l) {
        r[s] = r[--this.numPending];
        return;
      }
  }
}
function jm(a, { step: l, ...r } = {}) {
  const s = /* @__PURE__ */ new WeakMap();
  return Object.assign((f, d) => {
    const h = s.get(f) ?? new hN(l);
    s.set(f, h);
    const g = [];
    for (const b in d) {
      const y = d[b], p = a(f, h, b, y);
      g.push(p);
    }
    return () => {
      for (const b of g)
        b();
    };
  }, r, {
    get: (f, d) => s.get(f)?.get(d),
    flush: (f) => s.get(f)?.flush(),
    state: (f) => s.get(f)
  });
}
function mN(a) {
  let l = "";
  const { transformKeys: r = [], transformValues: s = {} } = a;
  for (let f = 0; f < r.length; f++) {
    const d = r[f], h = s[d].getCurrent();
    h !== void 0 && (zh(d, h) || (l += (l && " ") + jh(d, h)));
  }
  const u = a.get("pathRotation")?.get();
  return u && (l += (l && " ") + jh("rotate", u)), l || "none";
}
const OS = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ah = (a, l) => ys(a.get(l)?.get(), ql[l]), zm = (a, l, r, s) => {
  let u, f;
  if (ar.has(r)) {
    if (r !== "pathRotation") {
      const d = l.transformKeys ?? (l.transformKeys = []);
      (l.transformValues ?? (l.transformValues = {}))[r] = s, d.includes(r) || (d.push(r), d.sort((h, g) => ha.indexOf(h) - ha.indexOf(g)));
    }
    l.get("transform") || (!RS(a) && !l.get("transformBox") && zm(a, l, "transformBox", new cs("fill-box")), l.set("transform", new cs("none"), () => {
      Ou.get(a)?.check(), a.style.transform = mN(l);
    })), f = l.get("transform");
  } else OS.has(r) ? (l.get("transformOrigin") || l.set("transformOrigin", new cs(""), () => {
    const d = ah(l, "originX") ?? "50%", h = ah(l, "originY") ?? "50%", g = ah(l, "originZ") ?? 0;
    a.style.transformOrigin = `${d} ${h} ${g}`;
  }), f = l.get("transformOrigin")) : rr(r) ? u = () => {
    a.style.setProperty(r, s.getCurrent());
  } : u = () => {
    a.style[r] = ys(s.getCurrent(), ql[r]);
  };
  return l.set(r, s, u, f);
}, pN = (a) => RS(a) || _m(a), DS = (a, l) => {
  if (ar.has(l))
    return fR(a, l);
  const r = getComputedStyle(a), s = rr(l) ? r.getPropertyValue(l) : r[l];
  return typeof s == "string" && s.trim() || 0;
}, gN = /* @__PURE__ */ jm(zm, {
  test: pN,
  read: DS
});
function Bh(a) {
  return a.replace(/([A-Z])/g, (l) => `-${l.toLowerCase()}`);
}
const vN = [
  "transform",
  "opacity",
  "clipPath",
  "filter",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function yN(a, l) {
  if (!(l in a))
    return !1;
  const r = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(a), l) || Object.getOwnPropertyDescriptor(a, l);
  return r && typeof r.set == "function";
}
const H1 = (a, l, r, s, u = r) => {
  const f = yN(a, u);
  !f && (u.startsWith("data") || u.startsWith("aria")) && (u = Bh(u));
  const d = ql[r] || ql[u], h = f ? () => {
    a[u] = ys(s.get(), ql[r]);
  } : () => {
    const g = ys(s.get(), d);
    g == null ? a.removeAttribute(u) : a.setAttribute(u, String(g));
  };
  return l.set(r, s, h);
};
function bN(a, l, r, s) {
  return Pn.render(() => a.setAttribute("pathLength", "1")), r === "pathOffset" ? l.set(r, s, () => {
    const u = s.get();
    a.setAttribute("stroke-dashoffset", `${-u}`);
  }) : (l.get("stroke-dasharray") || l.set("stroke-dasharray", new cs("1 1"), () => {
    const u = l.get("pathLength")?.get() ?? 1, f = l.get("pathSpacing")?.get();
    a.setAttribute("stroke-dasharray", `${u} ${f ?? 1 - Number(u)}`);
  }), l.set(r, s, void 0, l.get("stroke-dasharray")));
}
const SN = (a, l, r, s) => r.startsWith("path") && !ar.has(r) ? bN(a, l, r, s) : r.startsWith("attr") ? H1(a, l, r, s, MS(r)) : r === "d" ? l.set(r, s, () => {
  const f = s.get()?.replace(/path\(|["')]/g, "");
  f === void 0 ? a.removeAttribute(r) : a.setAttribute(r, f);
}) : (ar.has(r) || OS.has(r) || rr(r) || r in a.style ? zm : H1)(a, l, r, s), xN = (a, l) => ar.has(l) ? ql[l]?.default || 0 : rr(l) || vN.includes(l) ? DS(a, l) || a.getAttribute(Bh(l)) || 0 : (l = MS(l), a.getAttribute(Bh(l)) ?? a.getAttribute(l) ?? void 0), EN = /* @__PURE__ */ jm(SN, {
  test: _m,
  read: xN
});
function MS(a) {
  return a.replace(/^attr([A-Z])/, (l, r) => r.toLowerCase());
}
function TN({ top: a, left: l, right: r, bottom: s }) {
  return {
    x: { min: l, max: r },
    y: { min: a, max: s }
  };
}
function CN(a, l) {
  return a;
}
function AN(a, l) {
  return TN(CN(a.getBoundingClientRect()));
}
const wN = {}, RN = (a) => _m(a) ? EN : gN;
class NN {
  constructor(l, r) {
    this.effect = l, this.current = r, this.KeyframeResolver = rN;
  }
  getValue(l) {
    return this.effect.get(this.current, l);
  }
  readValue(l, r) {
    return this.effect.read(this.current, l, r);
  }
  render() {
    this.effect.flush(this.current);
  }
  measureViewportBox() {
    return AN(this.current);
  }
  getProps() {
    return wN;
  }
}
function ON(a, l, r, s) {
  if (Vl.current?.track(a), s)
    return AS((f) => s.getValue(f, null), l, r, s);
  const u = RN(a);
  return wS(u, a, l, r, new NN(u, a));
}
const DN = /* @__PURE__ */ jm((a, l, r, s) => l.set(r, s, () => {
  a[r] = s.get();
}), {
  test: (a) => cm(a),
  read: (a, l) => {
    const r = a[l];
    return typeof r == "string" || typeof r == "number" ? r : void 0;
  }
});
function _S(a, l, r) {
  const s = Dm(a) ? a : Pu(a);
  return s.start(xS("", s, l, r)), s.animation;
}
const MN = /* @__PURE__ */ new WeakMap(), Lh = { current: null }, jS = { current: !1 }, _N = typeof window < "u";
function jN() {
  if (jS.current = !0, !!_N)
    if (window.matchMedia) {
      const a = window.matchMedia("(prefers-reduced-motion)"), l = () => Lh.current = a.matches;
      a.addEventListener("change", l), l();
    } else
      Lh.current = !1;
}
function V1(a, l) {
  const r = window.getComputedStyle(a);
  return rr(l) ? r.getPropertyValue(l) : r[l];
}
const q1 = /* @__PURE__ */ v.createContext({
  transformPagePoint: (a) => a,
  isStatic: !1,
  reducedMotion: "never"
});
function zN({ children: a, ...l }) {
  const r = v.useContext(q1);
  l = { ...r, ...l }, l.transition = bS(l.transition, r.transition), l.isStatic = GA(() => l.isStatic);
  const s = v.useMemo(() => l, [
    JSON.stringify(l.transition),
    l.transformPagePoint,
    l.reducedMotion,
    l.skipAnimations,
    l.isValidProp
  ]);
  return S.jsx(q1.Provider, { value: s, children: a });
}
function UN() {
  !jS.current && jN();
  const [a] = v.useState(Lh.current);
  return a;
}
function Um(a) {
  return typeof a == "object" && !Array.isArray(a);
}
function zS(a, l, r, s) {
  return a == null ? [] : typeof a == "string" && Um(l) ? NS(a, r, s) : a instanceof NodeList ? Array.from(a) : Array.isArray(a) ? a.filter((u) => u != null) : [a];
}
function BN(a, l, r) {
  return a * (l + 1) + r * l;
}
function US(a, l) {
  if (l.has(a))
    return l.get(a);
  const [, r, s] = a.match(/^(.+?)([+-][\d.]+)$/) || [];
  return l.has(r) ? Math.max(0, l.get(r) + parseFloat(s)) : void 0;
}
function LN(a, l, r, s) {
  return typeof l == "number" ? l : l.startsWith("-") || l.startsWith("+") ? Math.max(0, a + parseFloat(l)) : l === "<" ? r : l.startsWith("<") ? Math.max(0, r + parseFloat(l.slice(1))) : US(l, s) ?? a;
}
function HN(a, l, r) {
  for (let s = 0; s < a.length; s++) {
    const u = a[s];
    u.at > l && u.at < r && (qu(a, u), s--);
  }
}
function VN(a, l, r, s, u, f) {
  HN(a, u, f);
  for (let d = 0; d < l.length; d++)
    a.push({
      value: l[d],
      at: Zl(u, f, s[d]),
      easing: /* @__PURE__ */ Yb(r, d)
    });
}
function qN(a, l, r = 0) {
  const s = l + 1 + l * r;
  for (let u = 0; u < a.length; u++)
    a[u] = a[u] / s;
}
function YN(a, l) {
  return a.at === l.at ? a.value === null ? 1 : l.value === null ? -1 : 0 : a.at - l.at;
}
const PN = "easeInOut", kN = 20;
function GN(a, { defaultTransition: l = {}, ...r } = {}, s, u, f) {
  const d = l.duration || 0.3, h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), b = {}, y = /* @__PURE__ */ new Map();
  let p = 0, x = 0, T = 0;
  const w = (A, C) => {
    let D = C;
    const O = (M) => typeof M == "number" ? C + M : LN(x, M, p, y);
    for (let M = 0; M < A.length; M++) {
      const j = A[M];
      if (typeof j == "string") {
        y.set(j, x);
        continue;
      } else if (!Array.isArray(j)) {
        const ee = j.at === void 0 ? x : O(j.at);
        "sequence" in j ? (p = x = ee, x = w(j.sequence, ee), p = ee, D = Math.max(D, x)) : y.set(j.name, ee);
        continue;
      }
      let [P, K, z = {}] = j;
      z.at !== void 0 && (x = O(z.at));
      let Z = 0;
      const le = (ee, se, te, ue = 0, me = 0) => {
        const ae = XN(ee), { delay: B = 0, times: q = Yu(ae), type: G = l.type || "keyframes", repeat: $, repeatType: F, repeatDelay: ne = 0, ...ve } = se;
        let { ease: ye = l.ease || "easeOut", duration: R } = se;
        te.mixer || (te.mixer = se.mixer);
        const X = typeof B == "function" ? B(ue, me) : B, W = ae.length, J = Om(G) ? G : u?.[G || "keyframes"];
        if (W <= 2 && J) {
          let re = 100;
          if (W === 2 && $N(ae)) {
            const Pt = ae[1] - ae[0];
            re = Math.abs(Pt);
          }
          const pe = {
            ...l,
            ...ve
          };
          R !== void 0 && (pe.duration = /* @__PURE__ */ vn(R));
          const Ge = Qb(pe, re, J);
          ye = Ge.ease, R = Ge.duration;
        }
        R ?? (R = d);
        const de = x + X;
        q.length === 1 && q[0] === 0 && (q[1] = 1);
        const he = q.length - ae.length;
        if (he > 0 && tS(q, he), ae.length === 1 && ae.unshift(null), $ && $ < kN) {
          const re = R > 0 ? ne / R : 0;
          R = BN(R, $, ne);
          const pe = [...ae], Ge = [...q];
          ye = Array.isArray(ye) ? [...ye] : [ye];
          const Pt = [...ye], _t = F === "reverse" || F === "mirror";
          let kt = pe, nt = Pt;
          _t && (kt = [...pe].reverse(), F === "reverse" && (nt = [...Pt].reverse().map((De) => typeof De == "function" ? /* @__PURE__ */ dm(De) : De)));
          for (let De = 0; De < $; De++) {
            const Gt = _t && De % 2 === 0, Sa = Gt ? kt : pe, Rn = Gt ? nt : Pt, cl = (De + 1) * (1 + re);
            re > 0 && (ae.push(ae[ae.length - 1]), q.push(cl), ye.push("linear")), ae.push(...Sa);
            for (let Nn = 0; Nn < Sa.length; Nn++)
              q.push(Ge[Nn] + cl), ye.push(Nn === 0 ? "linear" : /* @__PURE__ */ Yb(Rn, Nn - 1));
          }
          qN(q, $, re);
        }
        const be = de + R;
        VN(te, ae, ye, q, de, be), Z = Math.max(X + R, Z), T = Math.max(be, T);
      };
      if (Dm(P)) {
        const ee = Y1(P, g);
        le(K, z, P1("default", ee));
      } else {
        const ee = zS(P, K, s, b), se = ee.length;
        for (let te = 0; te < se; te++) {
          K = K, z = z;
          const ue = ee[te], me = Y1(ue, g);
          for (const ae in K)
            le(K[ae], KN(z, ae), P1(ae, me), te, se);
        }
      }
      p = x, x += Z, D = Math.max(D, x);
    }
    return D;
  };
  return w(a, 0), f && (f.duration = T, f.labels = y), g.forEach((A, C) => {
    for (const D in A) {
      const O = A[D];
      O.sort(YN);
      const M = [], j = [], P = [];
      for (let le = 0; le < O.length; le++) {
        const { at: ee, value: se, easing: te } = O[le];
        M.push(se), j.push(/* @__PURE__ */ hs(0, T, ee)), P.push(te || "easeOut");
      }
      j[0] !== 0 && (j.unshift(0), M.unshift(M[0]), P.unshift(PN)), j[j.length - 1] !== 1 && (j.push(1), M.push(null)), h.has(C) || h.set(C, {
        keyframes: {},
        transition: {}
      });
      const K = h.get(C);
      K.keyframes[D] = M;
      const { type: z, ...Z } = l;
      K.transition[D] = {
        ...Z,
        duration: T,
        ease: P,
        times: j,
        mixer: O.mixer || l.mixer,
        ...r
      };
    }
  }), h;
}
function Y1(a, l) {
  return !l.has(a) && l.set(a, {}), l.get(a);
}
function P1(a, l) {
  return l[a] || (l[a] = []), l[a];
}
function XN(a) {
  return Array.isArray(a) ? a : [a];
}
function KN(a, l) {
  return a && a[l] ? {
    ...a,
    ...a[l]
  } : { ...a };
}
const ZN = (a) => typeof a == "number", $N = (a) => a.every(ZN);
function FN(a, l) {
  return Dm(a) || typeof a == "number" || typeof a == "string" && !Um(l);
}
function BS(a, l, r, s) {
  const u = [];
  if (FN(a, l))
    u.push(_S(a, Um(l) && l.default || l, r && (r.default || r)));
  else {
    if (a == null)
      return u;
    const f = zS(a, l, s), d = f.length;
    for (let h = 0; h < d; h++) {
      const g = f[h], b = { ...r };
      "delay" in b && typeof b.delay == "function" && (b.delay = b.delay(h, d)), g instanceof Element ? u.push(...ON(g, l, b, MN.get(g))) : u.push(...wS(fN(g) ?? DN, g, l, b));
    }
  }
  return u;
}
function QN(a, l, r, s) {
  const u = [], f = a.map((h) => {
    if (Array.isArray(h) && typeof h[0] == "function") {
      const g = h[0], b = Pu(0);
      return b.on("change", g), h.length === 1 ? [b, [0, 1]] : h.length === 2 ? [b, [0, 1], h[1]] : [b, h[1], h[2]];
    }
    return h;
  });
  return GN(f, l, r, { spring: Am }, s).forEach(({ keyframes: h, transition: g }, b) => {
    u.push(...BS(b, h, g));
  }), u;
}
let k1 = 0;
function IN(a, l) {
  const r = [...a], s = typeof r[0] == "function" ? Math.max(1, r.length - 1) : 2;
  return r[s] = { ...r[s], at: l }, r;
}
const G1 = (a, l) => l === void 0 ? a : { name: a, at: l };
function X1(a) {
  a.pause(), a.time = 0, a.stop();
}
class Wi {
  /**
   * `animations` are already running animations of `items`, as
   * animate() makes them. The timeline plays these until it's first
   * changed, so it costs nothing over the animations themselves until
   * then.
   */
  constructor(l = [], r = {}, s) {
    this.options = r, this.entries = [], this.repeatIndex = 0, this.prevTime = 0, this.markers = [], this.labels = /* @__PURE__ */ new Map(), this.totalDuration = 0, this.isDirty = !1, this.isDone = !1, this.isRebuilding = !1, this.playbackSpeed = 1, this.motionScope = Vl.current, this.isKilled = !1, this.isWrapped = !1, this.stop = () => {
      this.flush(), this.group?.stop();
    }, this.isPaused = r.autoplay === !1, this.newFinished(), l.forEach((f) => this.add(f)), s ? (this.isDirty = !1, this.isWrapped = !0, this.group = new Uh(s), this.watch()) : (this.invalidate(), this.flush());
    const { scope: u } = r;
    u && (u.animations.push(this), this.finished.then(() => qu(u.animations, this)));
  }
  /**
   * Add a segment, label or timeline. `at` overrides any `at` already
   * on the segment. The item itself is the handle for `move()` and
   * `remove()`.
   */
  add(l, r) {
    return l instanceof Wi && l.adopt(this), this.push({ item: l, at: r });
  }
  /**
   * Fire a callback when the playhead crosses `at`, in either direction.
   * It receives the direction: 1 forwards, -1 backwards.
   */
  call(l, r) {
    return this.push({
      item: l,
      at: r,
      marker: { name: "_m" + k1++, time: 0, callback: l }
    });
  }
  /**
   * Pause when the playhead reaches `at`.
   */
  addPause(l, r) {
    return this.push({
      item: r || {},
      at: l,
      marker: { name: "_m" + k1++, time: 0, callback: r, pause: !0 }
    });
  }
  /**
   * Change where an item starts.
   */
  move(l, r) {
    return this.entries.forEach((s) => {
      s.item === l && (s.at = r);
    }), this.invalidate();
  }
  /**
   * Remove a segment, label, callback or timeline.
   */
  remove(l) {
    return l instanceof Wi && (l.parent = void 0), this.entries = this.entries.filter((r) => r.item !== l), this.invalidate();
  }
  clear() {
    return this.entries = [], this.invalidate();
  }
  /**
   * The time of a label in seconds, or `undefined` if there's no label
   * with this name.
   */
  getLabelTime(l) {
    return this.flush(), this.labels.get(l);
  }
  /**
   * Jump to a time in seconds or a label.
   */
  seek(l) {
    return this.time = this.resolve(l), this;
  }
  /**
   * Play forwards or backwards to a time or label, then pause there.
   */
  playTo(l) {
    const r = this.resolve(l), s = Math.abs(this.speed);
    return this.speed = r < this.time ? -s : s, this.stopAt = r, this.clock || this.invalidate(), this.play(), this;
  }
  reverse() {
    return this.speed = -this.speed, this.play(), this;
  }
  get progress() {
    return this.duration ? this.time / this.duration : 0;
  }
  set progress(l) {
    this.time = l * this.duration;
  }
  get time() {
    return this.active()?.time ?? 0;
  }
  set time(l) {
    this.flush(), this.prevTime = l, this.group && (this.group.time = l), this.repeatIndex = this.currentRepeat();
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(l) {
    this.playbackSpeed = l, this.group && (this.group.speed = l);
  }
  get duration() {
    return this.flush(), this.isWrapped ? this.group.duration : this.totalDuration;
  }
  get iterationDuration() {
    return this.flush(), this.isWrapped ? this.group.iterationDuration : this.totalDuration;
  }
  get state() {
    return this.active()?.state ?? "idle";
  }
  get startTime() {
    return this.active()?.startTime ?? null;
  }
  play() {
    this.flush(), this.isPaused = !1, this.group?.play(), this.isDone && (this.newFinished(), this.watch());
  }
  pause() {
    this.flush(), this.isPaused = !0, this.group?.pause();
  }
  cancel() {
    this.flush(), this.group?.cancel();
  }
  complete() {
    this.flush(), this.group?.complete();
  }
  attachTimeline(l) {
    return this.flush(), this.scrollTimeline = l, this.detachScroll = this.group?.attachTimeline(l), () => {
      this.scrollTimeline = void 0, this.detachScroll?.();
    };
  }
  then(l, r) {
    return this.finished.then(l, r);
  }
  /**
   * The current animations, if any are running. Skipped animations
   * (skipAnimations, reduced motion) can leave the group empty.
   */
  active() {
    return this.flush(), this.group?.animations.length ? this.group : void 0;
  }
  push(l) {
    return this.entries.push(l), this.invalidate();
  }
  /**
   * Schedule a rebuild. A nested timeline passes changes up, as it's
   * built as part of its parent.
   */
  invalidate() {
    return this.parent ? this.parent.invalidate() : this.isDirty || (this.isDirty = !0, queueMicrotask(() => this.flush())), this;
  }
  /**
   * Apply pending changes now, so reads straight after a change
   * reflect it.
   */
  flush() {
    this.isDirty && !this.parent && !this.isKilled && this.build();
  }
  adopt(l) {
    this.group && (X1(this.group), this.group = void 0), this.isDirty = !1, this.parent = l;
  }
  build() {
    this.isDirty = !1, this.isWrapped = !1;
    const l = this.group;
    let r = 0;
    l && (this.isRebuilding = !0, this.scrollTimeline ? (this.detachScroll?.(), l.cancel()) : (r = l.animations.length ? l.time : 0, X1(l)), this.isRebuilding = !1);
    const { defaultTransition: s, onComplete: u, onUpdate: f, onRepeat: d, onReverseComplete: h, autoplay: g, scope: b, ...y } = this.options, p = {};
    b?.reduceMotion !== void 0 && (p.reduceMotion = b.reduceMotion), b?.skipAnimations !== void 0 && (p.skipAnimations = b.skipAnimations), Object.assign(p, y);
    const x = /* @__PURE__ */ new Map(), T = {}, w = Vl.current;
    Vl.current = this.motionScope;
    let A;
    try {
      A = QN(this.toSequence(x), { defaultTransition: s, ...p }, b, T);
    } finally {
      Vl.current = w;
    }
    const C = T.labels;
    let D = p.duration ?? T.duration;
    const O = T.duration ? D / T.duration : 1;
    if (C.forEach((j, P) => C.set(P, j * O)), this.markers = [], x.forEach((j, P) => {
      j.time = C.get(P), C.delete(P), D = Math.max(D, j.time), this.markers.push(j);
    }), this.markers.sort((j, P) => j.time - P.time), this.labels = C, this.totalDuration = D, this.clock = this.clockAnimation = void 0, this.markers.length || this.stopAt !== void 0 || f || d) {
      const j = this.clock = Pu(0);
      j.on("change", (P) => j === this.clock && this.onClock(P)), A.unshift(this.clockAnimation = _S(j, [0, D], {
        ...p,
        duration: D,
        ease: "linear"
      }));
    }
    const M = this.group = new Uh(A);
    r = Math.min(r, D), this.isDone && r < D && this.newFinished(), this.scrollTimeline ? this.detachScroll = M.attachTimeline(this.scrollTimeline) : (M.speed = this.playbackSpeed, this.isPaused && M.pause(), r && (M.time = r)), this.repeatIndex = this.currentRepeat(), this.prevTime = r || -1, this.watch();
  }
  toSequence(l) {
    return this.entries.map(({ item: r, at: s, marker: u }) => u ? (l.set(u.name, u), G1(u.name, s)) : r instanceof Wi ? { sequence: r.toSequence(l), at: s } : typeof r == "string" ? G1(r, s) : s === void 0 ? r : Array.isArray(r) ? IN(r, s) : { ...r, at: s });
  }
  resolve(l) {
    return this.flush(), typeof l == "number" ? l : US(l, this.labels) ?? this.time;
  }
  /**
   * The repeat the clock is in, from its time across all repeats.
   */
  currentRepeat() {
    const { repeat: l = 0, repeatDelay: r = 0, delay: s = 0 } = this.options, u = this.totalDuration + r, f = (this.clockAnimation?.time ?? 0) - s;
    return u && f > 0 ? Math.min(l, Math.floor(f / u)) : 0;
  }
  onClock(l) {
    let r = this.prevTime;
    if (this.prevTime = l, this.isRebuilding)
      return;
    const { onUpdate: s, onRepeat: u, repeatType: f = "loop" } = this.options;
    s?.(l);
    const d = this.currentRepeat();
    if (d !== this.repeatIndex && (this.repeatIndex = d, u?.(), f === "loop")) {
      const h = this.speed > 0;
      if (this.cross(r, h ? this.totalDuration : 0))
        return;
      r = h ? -1 : 1 / 0;
    }
    this.cross(r, l);
  }
  /**
   * Fire markers between two playhead times. Returns `true` if it
   * paused.
   */
  cross(l, r) {
    if (l === r)
      return;
    const s = r > l, u = (d) => s ? d > l && d <= r : d < l && d >= r, f = s ? this.markers : [...this.markers].reverse();
    for (const d of f)
      if (u(d.time) && (d.callback?.(s ? 1 : -1), d.pause))
        return this.pauseAt(d.time);
    if (this.stopAt !== void 0 && u(this.stopAt))
      return this.pauseAt(this.stopAt), this.stopAt = void 0, !0;
  }
  pauseAt(l) {
    return this.pause(), this.time = l, !0;
  }
  watch() {
    const l = this.group;
    l.finished.then(() => {
      if (l !== this.group || this.isDone)
        return;
      this.isDone = !0;
      const { onComplete: r, onReverseComplete: s } = this.options;
      (this.speed < 0 && s || r)?.(), this.resolveFinished();
    });
  }
  newFinished() {
    this.isDone = !1, this.finished = new Promise((r) => {
      this.resolveFinished = r;
    });
    const l = this.motionScope?.add(() => {
      this.isKilled = !0, this.stop();
    });
    l && this.finished.then(l);
  }
}
function JN(a) {
  return Array.isArray(a) && a.some(Array.isArray);
}
function WN(a = {}) {
  const { scope: l, reduceMotion: r, skipAnimations: s } = a;
  function u(f, d, h) {
    const g = Vl.current?.transition, b = {};
    r !== void 0 && (b.reduceMotion = r), s !== void 0 && (b.skipAnimations = s);
    let y;
    if (JN(f)) {
      const p = {
        ...b,
        ...d,
        scope: l
      };
      g && (p.defaultTransition = {
        ...g,
        ...p.defaultTransition
      }), y = new Wi(f, p);
    } else {
      const { onComplete: p, ...x } = h || {}, T = {
        ...b,
        ...g,
        ...x
      }, { onUpdate: w } = x, A = typeof f == "number" || typeof f == "string" && (typeof d == "string" || Array.isArray(d)) ? [
        w || (() => {
        }),
        Array.isArray(d) ? d : [f, d],
        { ...T, onUpdate: void 0 }
      ] : [f, d, T];
      y = new Wi([A], { ...b, onComplete: p, scope: l }, BS(f, d, T, l));
    }
    return y;
  }
  return u;
}
const eO = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ WN(),
  {
    /**
     * Register an effect so `animate()` can animate the subjects it
     * claims, for instance `animate.addEffect(threeEffect)`. The most
     * recently added effect is tested first. DOM elements are always
     * animated directly.
     */
    addEffect: cN,
    removeEffect: CS
  }
);
function tO(a, l, r, s) {
  if (a == null)
    return [];
  const u = NS(a, s), f = u.length, d = [];
  for (let g = 0; g < f; g++) {
    const b = u[g], y = { ...r };
    typeof y.delay == "function" && (y.delay = y.delay(g, f));
    for (const p in l) {
      let x = l[p];
      Array.isArray(x) || (x = [x]);
      const T = {
        ...SS(y, p)
      };
      T.duration && (T.duration = /* @__PURE__ */ vn(T.duration)), T.delay && (T.delay = /* @__PURE__ */ vn(T.delay));
      const w = kR(b), A = PR(p, T.pseudoElement || ""), C = w.get(A);
      C && C.stop(), d.push({
        map: w,
        key: A,
        unresolvedKeyframes: x,
        options: {
          ...T,
          element: b,
          name: p,
          allowFlatten: !y.type && !y.ease
        }
      });
    }
  }
  for (let g = 0; g < d.length; g++) {
    const { unresolvedKeyframes: b, options: y } = d[g], { element: p, name: x, pseudoElement: T } = y;
    !T && b[0] === null && (b[0] = V1(p, x)), sS(b), uN(b, x), !T && b.length < 2 && b.unshift(V1(p, x)), y.keyframes = b;
  }
  const h = [];
  for (let g = 0; g < d.length; g++) {
    const { map: b, key: y, options: p } = d[g], x = new mS(p);
    b.set(y, x), x.finished.finally(() => b.delete(y)), h.push(x);
  }
  return h;
}
const nO = (a) => {
  function l(r, s, u) {
    return new Uh(tO(r, s, u, a));
  }
  return l;
}, aO = /* @__PURE__ */ nO();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const lO = (a) => a.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), LS = (...a) => a.filter((l, r, s) => !!l && l.trim() !== "" && s.indexOf(l) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var iO = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const rO = v.forwardRef(
  ({
    color: a = "currentColor",
    size: l = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: s,
    className: u = "",
    children: f,
    iconNode: d,
    ...h
  }, g) => v.createElement(
    "svg",
    {
      ref: g,
      ...iO,
      width: l,
      height: l,
      stroke: a,
      strokeWidth: s ? Number(r) * 24 / Number(l) : r,
      className: LS("lucide", u),
      ...h
    },
    [
      ...d.map(([b, y]) => v.createElement(b, y)),
      ...Array.isArray(f) ? f : [f]
    ]
  )
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ce = (a, l) => {
  const r = v.forwardRef(
    ({ className: s, ...u }, f) => v.createElement(rO, {
      ref: f,
      iconNode: l,
      className: LS(`lucide-${lO(a)}`, s),
      ...u
    })
  );
  return r.displayName = `${a}`, r;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const HS = Ce("Activity", [
  [
    "path",
    {
      d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
      key: "169zse"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const sO = Ce("ArrowLeftRight", [
  ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }],
  ["path", { d: "M4 7h16", key: "6tx8e3" }],
  ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }],
  ["path", { d: "M20 17H4", key: "h6l3hr" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const oO = Ce("ArrowLeftToLine", [
  ["path", { d: "M3 19V5", key: "rwsyhb" }],
  ["path", { d: "m13 6-6 6 6 6", key: "1yhaz7" }],
  ["path", { d: "M7 12h14", key: "uoisry" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const uO = Ce("BookmarkPlus", [
  ["path", { d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z", key: "1fy3hk" }],
  ["line", { x1: "12", x2: "12", y1: "7", y2: "13", key: "1cppfj" }],
  ["line", { x1: "15", x2: "9", y1: "10", y2: "10", key: "1gty7f" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const cO = Ce("Bookmark", [
  ["path", { d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z", key: "1fy3hk" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bm = Ce("Bot", [
  ["path", { d: "M12 8V4H8", key: "hb8ula" }],
  ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2", key: "enze0r" }],
  ["path", { d: "M2 14h2", key: "vft8re" }],
  ["path", { d: "M20 14h2", key: "4cs60a" }],
  ["path", { d: "M15 13v2", key: "1xurst" }],
  ["path", { d: "M9 13v2", key: "rq6x2g" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const fO = Ce("Box", [
  [
    "path",
    {
      d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
      key: "hh9hay"
    }
  ],
  ["path", { d: "m3.3 7 8.7 5 8.7-5", key: "g66t2b" }],
  ["path", { d: "M12 22V12", key: "d0xqtd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const VS = Ce("Camera", [
  [
    "path",
    {
      d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",
      key: "1tc9qg"
    }
  ],
  ["circle", { cx: "12", cy: "13", r: "3", key: "1vg3eu" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const dO = Ce("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qS = Ce("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const hO = Ce("CircleAlert", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Du = Ce("CircleStop", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["rect", { x: "9", y: "9", width: "6", height: "6", rx: "1", key: "1ssd4o" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const mO = Ce("Circle", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const pO = Ce("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const gO = Ce("FileVideo", [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "m10 11 5 3-5 3v-6Z", key: "7ntvm4" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const YS = Ce("FolderOpen", [
  [
    "path",
    {
      d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
      key: "usdka0"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const vO = Ce("Info", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const yO = Ce("Layers", [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo"
    }
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc"
    }
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const bO = Ce("ListChecks", [
  ["path", { d: "m3 17 2 2 4-4", key: "1jhpwq" }],
  ["path", { d: "m3 7 2 2 4-4", key: "1obspn" }],
  ["path", { d: "M13 6h8", key: "15sg57" }],
  ["path", { d: "M13 12h8", key: "h98zly" }],
  ["path", { d: "M13 18h8", key: "oe0vm4" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const SO = Ce("ListVideo", [
  ["path", { d: "M12 12H3", key: "18klou" }],
  ["path", { d: "M16 6H3", key: "1wxfjs" }],
  ["path", { d: "M12 18H3", key: "11ftsu" }],
  ["path", { d: "m16 12 5 3-5 3v-6Z", key: "zpskkp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const xO = Ce("LocateFixed", [
  ["line", { x1: "2", x2: "5", y1: "12", y2: "12", key: "bvdh0s" }],
  ["line", { x1: "19", x2: "22", y1: "12", y2: "12", key: "1tbv5k" }],
  ["line", { x1: "12", x2: "12", y1: "2", y2: "5", key: "11lu5j" }],
  ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }],
  ["circle", { cx: "12", cy: "12", r: "7", key: "fim9np" }],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const EO = Ce("LogOut", [
  ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }],
  ["polyline", { points: "16 17 21 12 16 7", key: "1gabdz" }],
  ["line", { x1: "21", x2: "9", y1: "12", y2: "12", key: "1uyos4" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const TO = Ce("Maximize", [
  ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
  ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
  ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
  ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CO = Ce("Minimize", [
  ["path", { d: "M8 3v3a2 2 0 0 1-2 2H3", key: "hohbtr" }],
  ["path", { d: "M21 8h-3a2 2 0 0 1-2-2V3", key: "5jw1f3" }],
  ["path", { d: "M3 16h3a2 2 0 0 1 2 2v3", key: "198tvr" }],
  ["path", { d: "M16 21v-3a2 2 0 0 1 2-2h3", key: "ph8mxp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const AO = Ce("Moon", [
  ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Lm = Ce("Pause", [
  ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }],
  ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Mu = Ce("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const K1 = Ce("Radio", [
  ["path", { d: "M4.9 19.1C1 15.2 1 8.8 4.9 4.9", key: "1vaf9d" }],
  ["path", { d: "M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5", key: "u1ii0m" }],
  ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }],
  ["path", { d: "M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5", key: "1j5fej" }],
  ["path", { d: "M19.1 4.9C23 8.8 23 15.1 19.1 19", key: "10b0cb" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PS = Ce("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const kS = Ce("Route", [
  ["circle", { cx: "6", cy: "19", r: "3", key: "1kj8tv" }],
  ["path", { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15", key: "1d8sl" }],
  ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const GS = Ce("Settings2", [
  ["path", { d: "M20 7h-9", key: "3s1dr2" }],
  ["path", { d: "M14 17H5", key: "gfn3mx" }],
  ["circle", { cx: "17", cy: "17", r: "3", key: "18b49y" }],
  ["circle", { cx: "7", cy: "7", r: "3", key: "dfmy0x" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Hm = Ce("SkipBack", [
  ["polygon", { points: "19 20 9 12 19 4 19 20", key: "o2sva" }],
  ["line", { x1: "5", x2: "5", y1: "19", y2: "5", key: "1ocqjk" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const wO = Ce("Square", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const RO = Ce("StepBack", [
  ["line", { x1: "18", x2: "18", y1: "20", y2: "4", key: "cun8e5" }],
  ["polygon", { points: "14,20 4,12 14,4", key: "ypakod" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const NO = Ce("StepForward", [
  ["line", { x1: "6", x2: "6", y1: "4", y2: "20", key: "fy8qot" }],
  ["polygon", { points: "10,4 20,12 10,20", key: "1mc1pf" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const OO = Ce("Sun", [
  ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }],
  ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }],
  ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Vm = Ce("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const XS = Ce("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qm = Ce("Video", [
  [
    "path",
    {
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec"
    }
  ],
  ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ym = Ce("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
var DO = Object.defineProperty, Pm = (a, l) => DO(a, "name", { value: l, configurable: !0 });
function Hh(a, l) {
  if (typeof a == "function")
    return a(l);
  a != null && (a.current = l);
}
Pm(Hh, "setRef");
function km(...a) {
  return (l) => {
    let r = !1;
    const s = a.map((u) => {
      const f = Hh(u, l);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let u = 0; u < s.length; u++) {
          const f = s[u];
          typeof f == "function" ? f() : Hh(a[u], null);
        }
      };
  };
}
Pm(km, "composeRefs");
function ke(...a) {
  return v.useCallback(km(...a), a);
}
Pm(ke, "useComposedRefs");
var MO = Object.defineProperty, ln = (a, l) => MO(a, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function ma(a) {
  const l = v.forwardRef((r, s) => {
    let { children: u, ...f } = r, d = null, h = !1;
    const g = [];
    u = IS(u), v.Children.forEach(u, (x) => {
      if (FS(x)) {
        h = !0;
        const T = x;
        let w = "child" in T.props ? T.props.child : T.props.children;
        for (; Gm(w) && typeof _u == "function"; )
          w = _u(w._payload);
        d = jO(T, w), g.push(d?.props?.children);
      } else
        g.push(x);
    }), d ? d = v.cloneElement(d, void 0, g) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && v.Children.count(u) === 1 && v.isValidElement(u) && (d = u)
    );
    const b = d ? $S(d) : void 0, y = ke(s, b);
    if (!d) {
      if (u || u === 0)
        throw new Error(
          h ? BO(a) : UO(a)
        );
      return u;
    }
    const p = ZS(f, d.props ?? {});
    return d.type !== v.Fragment && (p.ref = s ? y : b), v.cloneElement(d, p);
  });
  return l.displayName = `${a}.Slot`, l;
}
ln(ma, "createSlot");
var il = /* @__PURE__ */ ma("Slot"), KS = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function _O(a) {
  const l = /* @__PURE__ */ ln((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return l.displayName = `${a}.Slottable`, l.__radixId = KS, l;
}
ln(_O, "createSlottable");
var jO = /* @__PURE__ */ ln((a, l) => "child" in a.props ? v.isValidElement(l) ? v.cloneElement(l, void 0, a.props.children(l.props.children)) : null : v.isValidElement(l) ? l : null, "getSlottableElementFromSlottable");
function ZS(a, l) {
  const r = { ...l };
  for (const s in l) {
    const u = a[s], f = l[s];
    /^on[A-Z]/.test(s) ? u && f ? r[s] = (...h) => {
      const g = f(...h);
      return u(...h), g;
    } : u && (r[s] = u) : s === "style" ? r[s] = { ...u, ...f } : s === "className" ? r[s] = [u, f].filter(Boolean).join(" ") : s === "aria-describedby" && (r[s] = JS(f, u));
  }
  return { ...a, ...r };
}
ln(ZS, "mergeProps");
function $S(a) {
  let l = Object.getOwnPropertyDescriptor(a.props, "ref")?.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? a.ref : (l = Object.getOwnPropertyDescriptor(a, "ref")?.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? a.props.ref : a.props.ref || a.ref);
}
ln($S, "getElementRef");
function FS(a) {
  return v.isValidElement(a) && typeof a.type == "function" && "__radixId" in a.type && a.type.__radixId === KS;
}
ln(FS, "isSlottable");
var zO = Symbol.for("react.lazy");
function Gm(a) {
  return a != null && typeof a == "object" && "$$typeof" in a && a.$$typeof === zO && "_payload" in a && QS(a._payload);
}
ln(Gm, "isLazyComponent");
function QS(a) {
  return typeof a == "object" && a !== null && "then" in a;
}
ln(QS, "isPromiseLike");
function IS(a) {
  let l = a;
  for (; Gm(l) && typeof _u == "function"; )
    l = _u(l._payload);
  return l;
}
ln(IS, "useUnwrappedLazy");
function JS(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const r of a)
    if (typeof r == "string")
      for (const s of String(r).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
ln(JS, "concatAriaDescribedby");
var UO = /* @__PURE__ */ ln((a) => `${a} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), BO = /* @__PURE__ */ ln((a) => `${a} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), _u = Kl[" use ".trim().toString()], LO = Object.defineProperty, HO = (a, l) => LO(a, "name", { value: l, configurable: !0 }), VO = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
], Ke = VO.reduce((a, l) => {
  const r = /* @__PURE__ */ ma(`Primitive.${l}`), s = v.forwardRef((u, f) => {
    const { asChild: d, ...h } = u, g = d ? r : l;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ S.jsx(g, { ...h, ref: f });
  });
  return s.displayName = `Primitive.${l}`, { ...a, [l]: s };
}, {});
function WS(a, l) {
  a && Vu.flushSync(() => a.dispatchEvent(l));
}
HO(WS, "dispatchDiscreteCustomEvent");
var qO = Object.defineProperty, YO = (a, l) => qO(a, "name", { value: l, configurable: !0 }), PO = Object.freeze({
  // See: https://github.com/twbs/bootstrap/blob/main/scss/mixins/_visually-hidden.scss
  position: "absolute",
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  wordWrap: "normal"
}), kO = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ YO(function(l, r) {
    return /* @__PURE__ */ S.jsx(
      Ke.span,
      {
        ...l,
        ref: r,
        style: { ...PO, ...l.style }
      }
    );
  }, "VisuallyHidden")
), GO = Object.defineProperty, pn = (a, l) => GO(a, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function XO(a, l) {
  const r = v.createContext(l);
  r.displayName = a + "Context";
  const s = /* @__PURE__ */ pn((f) => {
    const { children: d, ...h } = f, g = v.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ S.jsx(r.Provider, { value: g, children: d });
  }, "Provider");
  s.displayName = a + "Provider";
  function u(f, d = {}) {
    const { optional: h = !1 } = d, g = v.useContext(r);
    if (g) return g;
    if (l !== void 0) return l;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${a}\``);
  }
  return pn(u, "useContext"), [s, u];
}
pn(XO, "createContext");
// @__NO_SIDE_EFFECTS__
function yn(a, l = []) {
  let r = [];
  function s(f, d) {
    const h = v.createContext(d);
    h.displayName = f + "Context";
    const g = r.length;
    r = [...r, d];
    const b = /* @__PURE__ */ pn((p) => {
      const { scope: x, children: T, ...w } = p, A = x?.[a]?.[g] || h, C = v.useMemo(() => w, Object.values(w));
      return /* @__PURE__ */ S.jsx(A.Provider, { value: C, children: T });
    }, "Provider");
    b.displayName = f + "Provider";
    function y(p, x, T = {}) {
      const { optional: w = !1 } = T, A = x?.[a]?.[g] || h, C = v.useContext(A);
      if (C) return C;
      if (d !== void 0) return d;
      if (!w)
        throw new Error(`\`${p}\` must be used within \`${f}\``);
    }
    return pn(y, "useContext"), [b, y];
  }
  pn(s, "createContext");
  const u = /* @__PURE__ */ pn(() => {
    const f = r.map((d) => v.createContext(d));
    return /* @__PURE__ */ pn(function(h) {
      const g = h?.[a] || f;
      return v.useMemo(
        () => ({ [`__scope${a}`]: { ...h, [a]: g } }),
        [h, g]
      );
    }, "useScope");
  }, "createScope");
  return u.scopeName = a, [s, ex(u, ...l)];
}
pn(yn, "createContextScope");
function ex(...a) {
  const l = a[0];
  if (a.length === 1) return l;
  const r = /* @__PURE__ */ pn(() => {
    const s = a.map((u) => ({
      useScope: u(),
      scopeName: u.scopeName
    }));
    return /* @__PURE__ */ pn(function(f) {
      const d = s.reduce((h, { useScope: g, scopeName: b }) => {
        const p = g(f)[`__scope${b}`];
        return { ...h, ...p };
      }, {});
      return v.useMemo(() => ({ [`__scope${l.scopeName}`]: d }), [d]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = l.scopeName, r;
}
pn(ex, "composeContextScopes");
var Mt = globalThis?.document ? v.useLayoutEffect : () => {
}, KO = Object.defineProperty, dt = (a, l) => KO(a, "name", { value: l, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function Xm(a) {
  const l = a + "CollectionProvider", [r, s] = /* @__PURE__ */ yn(l), [u, f] = r(
    l,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), d = /* @__PURE__ */ dt((A) => {
    const { scope: C, children: D } = A, O = v.useRef(null), M = v.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ S.jsx(u, { scope: C, itemMap: M, collectionRef: O, children: D });
  }, "CollectionProvider");
  d.displayName = l;
  const h = a + "CollectionSlot", g = /* @__PURE__ */ ma(h), b = v.forwardRef(
    (A, C) => {
      const { scope: D, children: O } = A, M = f(h, D), j = ke(C, M.collectionRef);
      return /* @__PURE__ */ S.jsx(g, { ref: j, children: O });
    }
  );
  b.displayName = h;
  const y = a + "CollectionItemSlot", p = "data-radix-collection-item", x = /* @__PURE__ */ ma(y), T = v.forwardRef(
    (A, C) => {
      const { scope: D, children: O, ...M } = A, j = v.useRef(null), P = ke(C, j), K = f(y, D);
      return v.useEffect(() => (K.itemMap.set(j, { ref: j, ...M }), () => void K.itemMap.delete(j))), /* @__PURE__ */ S.jsx(x, { [p]: "", ref: P, children: O });
    }
  );
  T.displayName = y;
  function w(A) {
    const C = f(a + "CollectionConsumer", A);
    return v.useCallback(() => {
      const O = C.collectionRef.current;
      if (!O) return [];
      const M = Array.from(O.querySelectorAll(`[${p}]`));
      return Array.from(C.itemMap.values()).sort(
        (K, z) => M.indexOf(K.ref.current) - M.indexOf(z.ref.current)
      );
    }, [C.collectionRef, C.itemMap]);
  }
  return dt(w, "useCollection"), [
    { Provider: d, Slot: b, ItemSlot: T },
    w,
    s
  ];
}
dt(Xm, "createCollection");
var Z1 = /* @__PURE__ */ new WeakMap(), uu = class Fa extends Map {
  static {
    dt(this, "OrderedDict");
  }
  #e;
  constructor(l) {
    super(l), this.#e = [...super.keys()], Z1.set(this, !0);
  }
  set(l, r) {
    return Z1.get(this) && !this.has(l) && this.#e.push(l), super.set(l, r), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(l, r, s) {
    const u = this.has(r), f = u ? this.size : this.size + 1, d = Km(l), h = d >= 0 ? Math.min(d, f - 1) : Math.max(f + d, 0);
    if (u ? this.#e.indexOf(r) === h : h === this.size)
      return this.set(r, s), this;
    const g = this.#e.filter((y) => y !== r);
    g.splice(h, 0, r);
    const b = g.map((y) => [
      y,
      y === r ? s : this.get(y)
    ]);
    this.clear();
    for (const [y, p] of b)
      this.set(y, p);
    return this;
  }
  with(l, r, s) {
    const u = new Fa(this);
    return u.insert(l, r, s), u;
  }
  before(l) {
    const r = this.#e.indexOf(l) - 1;
    if (!(r < 0))
      return this.entryAt(r);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(l, r, s) {
    const u = this.#e.indexOf(l);
    if (u === -1)
      return this;
    const f = this.#e.indexOf(r), d = f !== -1 && f < u ? u - 1 : u;
    return this.insert(d, r, s);
  }
  after(l) {
    let r = this.#e.indexOf(l);
    if (r = r === -1 || r === this.size - 1 ? -1 : r + 1, r !== -1)
      return this.entryAt(r);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(l, r, s) {
    const u = this.#e.indexOf(l);
    if (u === -1)
      return this;
    const f = this.#e.indexOf(r), d = f !== -1 && f <= u ? u : u + 1;
    return this.insert(d, r, s);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return this.#e = [], super.clear();
  }
  delete(l) {
    const r = super.delete(l);
    return r && this.#e.splice(this.#e.indexOf(l), 1), r;
  }
  deleteAt(l) {
    const r = this.keyAt(l);
    return r !== void 0 ? this.delete(r) : !1;
  }
  at(l) {
    const r = bu(this.#e, l);
    if (r !== void 0)
      return this.get(r);
  }
  entryAt(l) {
    const r = bu(this.#e, l);
    if (r !== void 0)
      return [r, this.get(r)];
  }
  indexOf(l) {
    return this.#e.indexOf(l);
  }
  keyAt(l) {
    return bu(this.#e, l);
  }
  from(l, r) {
    const s = this.indexOf(l);
    if (s === -1)
      return;
    let u = s + r;
    return u < 0 && (u = 0), u >= this.size && (u = this.size - 1), this.at(u);
  }
  keyFrom(l, r) {
    const s = this.indexOf(l);
    if (s === -1)
      return;
    let u = s + r;
    return u < 0 && (u = 0), u >= this.size && (u = this.size - 1), this.keyAt(u);
  }
  find(l, r) {
    let s = 0;
    for (const u of this) {
      if (Reflect.apply(l, r, [u, s, this]))
        return u;
      s++;
    }
  }
  findIndex(l, r) {
    let s = 0;
    for (const u of this) {
      if (Reflect.apply(l, r, [u, s, this]))
        return s;
      s++;
    }
    return -1;
  }
  filter(l, r) {
    const s = [];
    let u = 0;
    for (const f of this)
      Reflect.apply(l, r, [f, u, this]) && s.push(f), u++;
    return new Fa(s);
  }
  map(l, r) {
    const s = [];
    let u = 0;
    for (const f of this)
      s.push([f[0], Reflect.apply(l, r, [f, u, this])]), u++;
    return new Fa(s);
  }
  reduce(...l) {
    const [r, s] = l, u = l.length > 1;
    if (!u && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = 0, d = s;
    for (const h of this)
      f === 0 && !u ? d = h : d = Reflect.apply(r, this, [d, h, f, this]), f++;
    return d;
  }
  reduceRight(...l) {
    const [r, s] = l, u = l.length > 1;
    if (!u && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = s;
    for (let d = this.size - 1; d >= 0; d--) {
      const h = this.entryAt(d);
      d === this.size - 1 && !u ? f = h : f = Reflect.apply(r, this, [f, h, d, this]);
    }
    return f;
  }
  /**
   * Sorts the dictionary in place. This method mutates the dictionary and
   * returns a reference to the same object
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  sort(l) {
    if (typeof l != "function")
      throw new TypeError("OrderedDict.sort requires a compare function");
    const r = [...this.entries()].sort(l);
    this.clear();
    for (const [s, u] of r)
      this.set(s, u);
    return this;
  }
  /**
   * Returns a copy of the dictionary with its elements sorted.
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  toSorted(l) {
    if (typeof l != "function")
      throw new TypeError("OrderedDict.toSorted requires a compare function");
    const r = [...this.entries()].sort(l);
    return new Fa(r);
  }
  toReversed() {
    const l = new Fa();
    for (let r = this.size - 1; r >= 0; r--) {
      const s = this.keyAt(r), u = this.get(s);
      l.set(s, u);
    }
    return l;
  }
  toSpliced(...l) {
    const r = [...this.entries()];
    return r.splice(...l), new Fa(r);
  }
  slice(l, r) {
    const s = new Fa();
    for (const u of this.#e.slice(l, r))
      s.set(u, this.get(u));
    return s;
  }
  every(l, r) {
    let s = 0;
    for (const u of this) {
      if (!Reflect.apply(l, r, [u, s, this]))
        return !1;
      s++;
    }
    return !0;
  }
  some(l, r) {
    let s = 0;
    for (const u of this) {
      if (Reflect.apply(l, r, [u, s, this]))
        return !0;
      s++;
    }
    return !1;
  }
};
function bu(a, l) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(a, l);
  const r = tx(a, l);
  return r === -1 ? void 0 : a[r];
}
dt(bu, "at");
function tx(a, l) {
  const r = a.length, s = Km(l), u = s >= 0 ? s : r + s;
  return u < 0 || u >= r ? -1 : u;
}
dt(tx, "toSafeIndex");
function Km(a) {
  return a !== a || a === 0 ? 0 : Math.trunc(a);
}
dt(Km, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function ZO(a) {
  const l = a + "CollectionProvider", [r, s] = /* @__PURE__ */ yn(l), [u, f] = r(l);
  u.displayName = a + "CollectionStableContextProvider";
  const [d, h] = r(l);
  d.displayName = a + "CollectionStatefulContextProvider";
  const g = /* @__PURE__ */ dt(({ state: K, ...z }) => K ? /* @__PURE__ */ S.jsx(y, { ...z, state: K }) : /* @__PURE__ */ S.jsx(b, { ...z }), "CollectionProvider");
  g.displayName = l;
  const b = /* @__PURE__ */ dt((K) => {
    const z = O();
    return /* @__PURE__ */ S.jsx(y, { ...K, state: z });
  }, "CollectionInit");
  b.displayName = a + "CollectionInit";
  const y = /* @__PURE__ */ dt((K) => {
    const { scope: z, children: Z, state: le } = K, ee = v.useRef(null), [se, te] = v.useState(
      null
    ), ue = ke(ee, te), [me, ae] = le, B = v.useRef(
      new uu()
    ), q = v.useCallback(() => {
      const G = B.current;
      return lx(G) || G.sort(Su), G;
    }, []);
    return v.useEffect(() => {
      if (!se)
        return;
      const G = ix(() => {
        ae(($) => {
          const F = $.toSorted(Su);
          return F.some(([ve], ye) => $.keyAt(ye) !== ve) ? F : $;
        });
      });
      return G.observe(se, {
        childList: !0,
        subtree: !0
      }), () => {
        G.disconnect();
      };
    }, [se, ae]), /* @__PURE__ */ S.jsx(
      u,
      {
        scope: z,
        collectionElementRef: ue,
        collectionElementRefObject: ee,
        getCollection: q,
        setCollection: ae,
        registryRef: B,
        children: /* @__PURE__ */ S.jsx(
          d,
          {
            scope: z,
            collectionElement: se,
            collection: me,
            children: Z
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  y.displayName = a + "CollectionProviderImpl";
  const p = a + "CollectionSlot", x = /* @__PURE__ */ ma(p), T = v.forwardRef(
    (K, z) => {
      const { scope: Z, children: le } = K, ee = f(p, Z), se = ke(z, ee.collectionElementRef);
      return /* @__PURE__ */ S.jsx(x, { ref: se, children: le });
    }
  );
  T.displayName = p;
  const w = a + "CollectionItemSlot", A = "data-radix-collection-item", C = /* @__PURE__ */ ma(w), D = v.forwardRef(
    (K, z) => {
      const { scope: Z, children: le, ...ee } = K, se = v.useRef(null), te = f(w, Z), { setCollection: ue, registryRef: me } = te, ae = v.useRef(ee);
      nx(ae.current, ee) || (ae.current = ee);
      const B = ae.current, q = v.useCallback(
        (F) => {
          const ne = me.current;
          F ? ne.set(F, {
            ...ae.current,
            element: F
          }) : se.current && ne.delete(se.current);
        },
        [me]
      ), G = ke(z, q, se);
      Mt(() => {
        const F = se.current, ne = me.current;
        F && ne.has(F) && ne.set(F, { ...B, element: F });
      }, [B, me]);
      const $ = v.useRef(null);
      return v.useEffect(() => {
        const F = se.current, ne = $.current;
        (ne?.element ?? null) === F && (!F || ne?.itemData === B) || ($.current = F ? { element: F, itemData: B } : null, ue((ve) => {
          const ye = new uu(ve);
          return ne && ne.element !== F && ye.delete(ne.element), F && ye.set(F, { ...B, element: F }), ye.sort(Su);
        }));
      }), v.useEffect(() => () => {
        const F = $.current;
        $.current = null, F && ue((ne) => {
          if (!ne.has(F.element))
            return ne;
          const ve = new uu(ne);
          return ve.delete(F.element), ve;
        });
      }, [ue]), /* @__PURE__ */ S.jsx(C, { [A]: "", ref: G, children: le });
    }
  );
  D.displayName = w;
  function O() {
    return v.useState(new uu());
  }
  dt(O, "useInitCollection");
  function M(K) {
    const { collection: z } = h(a + "CollectionConsumer", K);
    return z;
  }
  dt(M, "useCollection");
  function j(K) {
    const { getCollection: z } = f(a + "CollectionConsumer", K);
    return z;
  }
  return dt(j, "useGetCollection"), [
    { Provider: g, Slot: T, ItemSlot: D },
    {
      createCollectionScope: s,
      useCollection: M,
      useGetCollection: j,
      useInitCollection: O
    }
  ];
}
dt(ZO, "createCollection");
function nx(a, l) {
  if (a === l) return !0;
  if (typeof a != "object" || typeof l != "object" || a == null || l == null) return !1;
  const r = Object.keys(a), s = Object.keys(l);
  if (r.length !== s.length) return !1;
  for (const u of r)
    if (!Object.prototype.hasOwnProperty.call(l, u) || a[u] !== l[u]) return !1;
  return !0;
}
dt(nx, "shallowEqual");
function ax(a, l) {
  return !!(l.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_PRECEDING);
}
dt(ax, "isElementPreceding");
function lx(a) {
  let l;
  for (const r of a.keys()) {
    if (l) {
      const s = l.compareDocumentPosition(r);
      if (!(s & Node.DOCUMENT_POSITION_DISCONNECTED) && s & Node.DOCUMENT_POSITION_PRECEDING)
        return !1;
    }
    l = r;
  }
  return !0;
}
dt(lx, "isInDocumentOrder");
function Su(a, l) {
  return !a[1].element || !l[1].element ? 0 : ax(a[1].element, l[1].element) ? -1 : 1;
}
dt(Su, "sortByDocumentPosition");
function ix(a) {
  return new MutationObserver((r) => {
    for (const s of r)
      if (s.type === "childList") {
        a();
        return;
      }
  });
}
dt(ix, "getChildListObserver");
var $O = Object.defineProperty, sr = (a, l) => $O(a, "name", { value: l, configurable: !0 }), rx = !!(typeof window < "u" && window.document && window.document.createElement);
function je(a, l, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ sr(function(u) {
    if (a?.(u), r === !1 || !u || !u.defaultPrevented)
      return l?.(u);
  }, "handleEvent");
}
sr(je, "composeEventHandlers");
function FO(a) {
  if (!rx)
    throw new Error("Cannot access window outside of the DOM");
  return a?.ownerDocument?.defaultView ?? window;
}
sr(FO, "getOwnerWindow");
function Vh(a) {
  if (!rx)
    throw new Error("Cannot access document outside of the DOM");
  return a?.ownerDocument ?? document;
}
sr(Vh, "getOwnerDocument");
function sx(a, l = !1) {
  const { activeElement: r } = Vh(a);
  if (!r?.nodeName)
    return null;
  if (ox(r) && r.contentDocument)
    return sx(r.contentDocument.body, l);
  if (l) {
    const s = r.getAttribute("aria-activedescendant");
    if (s) {
      const u = Vh(r).getElementById(s);
      if (u)
        return u;
    }
  }
  return r;
}
sr(sx, "getActiveElement");
function ox(a) {
  return a.tagName === "IFRAME";
}
sr(ox, "isFrame");
var QO = Object.defineProperty, IO = (a, l) => QO(a, "name", { value: l, configurable: !0 }), $1 = Kl[" useEffectEvent ".trim().toString()], F1 = Kl[" useInsertionEffect ".trim().toString()];
function ux(a) {
  if (typeof $1 == "function")
    return $1(a);
  const l = v.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof F1 == "function" ? F1(() => {
    l.current = a;
  }) : Mt(() => {
    l.current = a;
  }), v.useMemo(() => ((...r) => l.current?.(...r)), []);
}
IO(ux, "useEffectEvent");
var JO = Object.defineProperty, Rs = (a, l) => JO(a, "name", { value: l, configurable: !0 }), WO = Kl[" useInsertionEffect ".trim().toString()] || Mt;
function $l({
  prop: a,
  defaultProp: l,
  onChange: r = /* @__PURE__ */ Rs(() => {
  }, "onChange"),
  caller: s
}) {
  const [u, f, d] = cx({
    defaultProp: l,
    onChange: r
  }), h = a !== void 0, g = h ? a : u, b = v.useCallback(
    (y) => {
      if (h) {
        const p = fx(y) ? y(a) : y;
        p !== a && d.current?.(p);
      } else
        f(y);
    },
    [h, a, f, d]
  );
  return [g, b];
}
Rs($l, "useControllableState");
function cx({
  defaultProp: a,
  onChange: l
}) {
  const [r, s] = v.useState(a), u = v.useRef(r), f = v.useRef(l);
  return WO(() => {
    f.current = l;
  }, [l]), v.useEffect(() => {
    u.current !== r && (f.current?.(r), u.current = r);
  }, [r, u]), [r, s, f];
}
Rs(cx, "useUncontrolledState");
function fx(a) {
  return typeof a == "function";
}
Rs(fx, "isFunction");
var Q1 = Symbol("RADIX:SYNC_STATE");
function eD(a, l, r, s) {
  const { prop: u, defaultProp: f, onChange: d, caller: h } = l, g = u !== void 0, b = ux(d), y = [{ ...r, state: f }];
  s && y.push(s);
  const [p, x] = v.useReducer(
    (C, D) => {
      if (D.type === Q1)
        return { ...C, state: D.state };
      const O = a(C, D);
      return g && !Object.is(O.state, C.state) && b(O.state), O;
    },
    ...y
  ), T = p.state, w = v.useRef(T);
  v.useEffect(() => {
    w.current !== T && (w.current = T, g || b(T));
  }, [T, w, g]);
  const A = v.useMemo(() => u !== void 0 ? { ...p, state: u } : p, [p, u]);
  return v.useEffect(() => {
    g && !Object.is(u, p.state) && x({ type: Q1, state: u });
  }, [u, p.state, g]), [A, x];
}
Rs(eD, "useControllableStateReducer");
var tD = Object.defineProperty, pa = (a, l) => tD(a, "name", { value: l, configurable: !0 });
function dx(a, l) {
  return v.useReducer((r, s) => l[r][s] ?? r, a);
}
pa(dx, "useStateMachine");
var or = /* @__PURE__ */ pa((a) => {
  const { present: l, children: r } = a, s = hx(l), u = typeof r == "function" ? r({ present: s.isPresent }) : v.Children.only(r), f = mx(s.ref, px(u));
  return typeof r == "function" || s.isPresent ? v.cloneElement(u, { ref: f }) : null;
}, "Presence");
function hx(a) {
  const [l, r] = v.useState(), s = v.useRef(null), u = v.useRef(a), f = v.useRef("none"), d = v.useRef(void 0), h = a ? "mounted" : "unmounted", [g, b] = dx(h, {
    mounted: {
      UNMOUNT: "unmounted",
      ANIMATION_OUT: "unmountSuspended"
    },
    unmountSuspended: {
      MOUNT: "mounted",
      ANIMATION_END: "unmounted"
    },
    unmounted: {
      MOUNT: "mounted"
    }
  });
  return v.useEffect(() => {
    g === "mounted" ? (f.current = d.current ?? Zi(s.current), d.current = void 0) : f.current = "none";
  }, [g]), Mt(() => {
    const y = s.current, p = u.current;
    if (p !== a) {
      const T = f.current, w = Zi(y);
      a ? (d.current = w, b("MOUNT")) : w === "none" || y?.display === "none" ? b("UNMOUNT") : b(p && T !== w ? "ANIMATION_OUT" : "UNMOUNT"), u.current = a;
    }
  }, [a, b]), Mt(() => {
    if (l) {
      let y;
      const p = l.ownerDocument.defaultView ?? window, x = /* @__PURE__ */ pa((w) => {
        const C = Zi(s.current).includes(CSS.escape(w.animationName));
        if (w.target === l && C && (b("ANIMATION_END"), !u.current)) {
          const D = l.style.animationFillMode;
          l.style.animationFillMode = "forwards", y = p.setTimeout(() => {
            l.style.animationFillMode === "forwards" && (l.style.animationFillMode = D);
          });
        }
      }, "handleAnimationEnd"), T = /* @__PURE__ */ pa((w) => {
        w.target === l && (f.current = Zi(s.current));
      }, "handleAnimationStart");
      return l.addEventListener("animationstart", T), l.addEventListener("animationcancel", x), l.addEventListener("animationend", x), () => {
        p.clearTimeout(y), l.removeEventListener("animationstart", T), l.removeEventListener("animationcancel", x), l.removeEventListener("animationend", x);
      };
    } else
      b("ANIMATION_END");
  }, [l, b]), {
    isPresent: ["mounted", "unmountSuspended"].includes(g),
    ref: v.useCallback((y) => {
      if (y) {
        const p = getComputedStyle(y);
        s.current = p, d.current = Zi(p);
      } else
        s.current = null;
      r(y);
    }, [])
  };
}
pa(hx, "usePresence");
function qh(a, l) {
  if (typeof a == "function")
    return a(l);
  a != null && (a.current = l);
}
pa(qh, "setRef");
function mx(...a) {
  const l = v.useRef(a);
  return l.current = a, v.useCallback((r) => {
    const s = l.current;
    let u = !1;
    const f = s.map((d) => {
      const h = qh(d, r);
      return !u && typeof h == "function" && (u = !0), h;
    });
    if (u)
      return () => {
        for (let d = 0; d < f.length; d++) {
          const h = f[d];
          typeof h == "function" ? h() : qh(s[d], null);
        }
      };
  }, []);
}
pa(mx, "useStableComposedRefs");
function Zi(a) {
  return a?.animationName || "none";
}
pa(Zi, "getAnimationName");
function px(a) {
  let l = Object.getOwnPropertyDescriptor(a.props, "ref")?.get, r = l && "isReactWarning" in l && l.isReactWarning;
  return r ? a.ref : (l = Object.getOwnPropertyDescriptor(a, "ref")?.get, r = l && "isReactWarning" in l && l.isReactWarning, r ? a.props.ref : a.props.ref || a.ref);
}
pa(px, "getElementRef");
var nD = Object.defineProperty, aD = (a, l) => nD(a, "name", { value: l, configurable: !0 }), lD = Kl[" useId ".trim().toString()] || (() => {
}), iD = 0;
function ua(a) {
  const [l, r] = v.useState(lD());
  return Mt(() => {
    a || r((s) => s ?? String(iD++));
  }, [a]), a || (l ? `radix-${l}` : "");
}
aD(ua, "useId");
var rD = Object.defineProperty, gx = (a, l) => rD(a, "name", { value: l, configurable: !0 }), sD = {
  LTR: "ltr"
}, vx = v.createContext(void 0), oD = /* @__PURE__ */ gx((a) => {
  const { dir: l, children: r } = a;
  return /* @__PURE__ */ S.jsx(vx.Provider, { value: l, children: r });
}, "DirectionProvider");
function ku(a) {
  const l = v.useContext(vx);
  return a || l || sD.LTR;
}
gx(ku, "useDirection");
var uD = Object.defineProperty, cD = (a, l) => uD(a, "name", { value: l, configurable: !0 }), I1 = Kl[" useInsertionEffect ".trim().toString()];
function el(a) {
  const l = v.useRef(a);
  return typeof I1 == "function" ? I1(() => {
    l.current = a;
  }) : Mt(() => {
    l.current = a;
  }), v.useMemo(() => ((...r) => l.current?.(...r)), []);
}
cD(el, "useCallbackRef");
var fD = Object.defineProperty, vt = (a, l) => fD(a, "name", { value: l, configurable: !0 }), Yh = "dismissableLayer.update", dD = "dismissableLayer.pointerDownOutside", hD = "dismissableLayer.focusOutside", J1, yx = v.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), bx = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ vt(function(l, r) {
    const {
      disableOutsidePointerEvents: s = !1,
      deferPointerDownOutside: u = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: d,
      onFocusOutside: h,
      onInteractOutside: g,
      onDismiss: b,
      ...y
    } = l, p = v.useContext(yx), [x, T] = v.useState(null), w = x?.ownerDocument ?? globalThis?.document, [, A] = v.useState({}), C = ke(r, T), D = Array.from(p.layers), [O] = [
      ...p.layersWithOutsidePointerEventsDisabled
    ].slice(-1), M = O ? D.indexOf(O) : -1, j = x ? D.indexOf(x) : -1, P = p.layersWithOutsidePointerEventsDisabled.size > 0, K = j >= M, z = v.useRef(!1), Z = xx(
      (te) => {
        d?.(te), g?.(te), te.defaultPrevented || b?.();
      },
      {
        ownerDocument: w,
        deferPointerDownOutside: u,
        isDeferredPointerDownOutsideRef: z,
        dismissableSurfaces: p.dismissableSurfaces,
        shouldHandlePointerDownOutside: v.useCallback(
          (te) => {
            if (!(te instanceof Node))
              return !1;
            const ue = [...p.branches].some(
              (me) => me.contains(te)
            );
            return K && !ue;
          },
          [p.branches, K]
        )
      }
    ), le = Ex((te) => {
      if (u && z.current)
        return;
      const ue = te.target;
      [...p.branches].some((ae) => ae.contains(ue)) || (h?.(te), g?.(te), te.defaultPrevented || b?.());
    }, w), ee = x ? j === D.length - 1 : !1, se = el((te) => {
      te.key === "Escape" && (f?.(te), !te.defaultPrevented && b && (te.preventDefault(), b()));
    });
    return v.useEffect(() => {
      if (ee)
        return w.addEventListener("keydown", se, { capture: !0 }), () => w.removeEventListener("keydown", se, { capture: !0 });
    }, [w, ee, se]), v.useEffect(() => {
      if (x)
        return s && (p.layersWithOutsidePointerEventsDisabled.size === 0 && (J1 = w.body.style.pointerEvents, w.body.style.pointerEvents = "none"), p.layersWithOutsidePointerEventsDisabled.add(x)), p.layers.add(x), Ph(), () => {
          s && (p.layersWithOutsidePointerEventsDisabled.delete(x), p.layersWithOutsidePointerEventsDisabled.size === 0 && (w.body.style.pointerEvents = J1));
        };
    }, [x, w, s, p]), v.useEffect(() => () => {
      x && (p.layers.delete(x), p.layersWithOutsidePointerEventsDisabled.delete(x), Ph());
    }, [x, p]), v.useEffect(() => {
      const te = /* @__PURE__ */ vt(() => A({}), "handleUpdate");
      return document.addEventListener(Yh, te), () => document.removeEventListener(Yh, te);
    }, []), /* @__PURE__ */ S.jsx(
      Ke.div,
      {
        ...y,
        ref: C,
        style: {
          pointerEvents: P ? K ? "auto" : "none" : void 0,
          ...l.style
        },
        onFocusCapture: je(l.onFocusCapture, le.onFocusCapture),
        onBlurCapture: je(l.onBlurCapture, le.onBlurCapture),
        onPointerDownCapture: je(
          l.onPointerDownCapture,
          Z.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
);
function Sx() {
  const a = v.useContext(yx), [l, r] = v.useState(null);
  return v.useEffect(() => {
    if (l)
      return a.dismissableSurfaces.add(l), () => {
        a.dismissableSurfaces.delete(l);
      };
  }, [l, a.dismissableSurfaces]), r;
}
vt(Sx, "useDismissableLayerSurface");
var mD = /* @__PURE__ */ vt(() => !0, "IS_TRUE");
function xx(a, l) {
  const {
    ownerDocument: r = globalThis?.document,
    deferPointerDownOutside: s = !1,
    isDeferredPointerDownOutsideRef: u,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: d = mD
  } = l, h = el(a), g = v.useRef(!1), b = v.useRef(!1), y = v.useRef(/* @__PURE__ */ new Map()), p = v.useRef(() => {
  });
  return v.useEffect(() => {
    function x() {
      b.current = !1, u.current = !1, y.current.clear();
    }
    vt(x, "resetOutsideInteraction");
    function T() {
      return Array.from(y.current.values()).some(Boolean);
    }
    vt(T, "isOutsideInteractionIntercepted");
    function w(M) {
      if (!b.current)
        return;
      const j = M.target;
      j instanceof Node && [...f].some((K) => K.contains(j)) || y.current.set(M.type, !0), M.type === "click" && window.setTimeout(() => {
        b.current && p.current();
      }, 0);
    }
    vt(w, "handleInteractionCapture");
    function A(M) {
      b.current && y.current.set(M.type, !1);
    }
    vt(A, "handleInteractionBubble");
    const C = /* @__PURE__ */ vt((M) => {
      if (M.target && !g.current) {
        let j = function() {
          r.removeEventListener("click", p.current);
          const K = T();
          x(), K || Zm(
            dD,
            h,
            P,
            { discrete: !0 }
          );
        };
        if (vt(j, "handleAndDispatchPointerDownOutsideEvent"), !d(M.target)) {
          r.removeEventListener("click", p.current), x(), g.current = !1;
          return;
        }
        const P = { originalEvent: M };
        b.current = !0, u.current = s && M.button === 0, y.current.clear(), !s || M.button !== 0 ? j() : (r.removeEventListener("click", p.current), p.current = j, r.addEventListener("click", p.current, { once: !0 }));
      } else
        r.removeEventListener("click", p.current), x();
      g.current = !1;
    }, "handlePointerDown"), D = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const M of D)
      r.addEventListener(M, w, !0), r.addEventListener(M, A);
    const O = window.setTimeout(() => {
      r.addEventListener("pointerdown", C);
    }, 0);
    return () => {
      window.clearTimeout(O), r.removeEventListener("pointerdown", C), r.removeEventListener("click", p.current);
      for (const M of D)
        r.removeEventListener(M, w, !0), r.removeEventListener(M, A);
    };
  }, [
    r,
    h,
    s,
    u,
    f,
    d
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ vt(() => g.current = !0, "onPointerDownCapture")
  };
}
vt(xx, "usePointerDownOutside");
function Ex(a, l = globalThis?.document) {
  const r = el(a), s = v.useRef(!1);
  return v.useEffect(() => {
    const u = /* @__PURE__ */ vt((f) => {
      f.target && !s.current && Zm(hD, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return l.addEventListener("focusin", u), () => l.removeEventListener("focusin", u);
  }, [l, r]), {
    onFocusCapture: /* @__PURE__ */ vt(() => s.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ vt(() => s.current = !1, "onBlurCapture")
  };
}
vt(Ex, "useFocusOutside");
function Ph() {
  const a = new CustomEvent(Yh);
  document.dispatchEvent(a);
}
vt(Ph, "dispatchUpdate");
function Zm(a, l, r, { discrete: s }) {
  const u = r.originalEvent.target, f = new CustomEvent(a, { bubbles: !1, cancelable: !0, detail: r });
  l && u.addEventListener(a, l, { once: !0 }), s ? WS(u, f) : u.dispatchEvent(f);
}
vt(Zm, "handleAndDispatchCustomEvent");
var pD = Object.defineProperty, ut = (a, l) => pD(a, "name", { value: l, configurable: !0 }), lh = "focusScope.autoFocusOnMount", ih = "focusScope.autoFocusOnUnmount", W1 = { bubbles: !1, cancelable: !0 }, Tx = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ ut(function(l, r) {
    const {
      loop: s = !1,
      trapped: u = !1,
      branches: f,
      onMountAutoFocus: d,
      onUnmountAutoFocus: h,
      ...g
    } = l, [b, y] = v.useState(null), p = el(d), x = el(h), T = v.useRef(null), w = ke(r, y), A = v.useRef(f);
    v.useEffect(() => {
      A.current = f;
    });
    const C = v.useCallback(
      (M) => M ? b?.contains(M) ? !0 : !!A.current?.some((j) => j.contains(M)) : !1,
      [b]
    ), D = v.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    v.useEffect(() => {
      if (u) {
        let M = function(z) {
          if (D.paused || !b) return;
          const Z = z.target;
          C(Z) ? T.current = Z : oa(T.current, { select: !0 });
        }, j = function(z) {
          if (D.paused || !b) return;
          const Z = z.relatedTarget;
          Z !== null && (C(Z) || oa(T.current, { select: !0 }));
        }, P = function(z) {
          if (document.activeElement === document.body)
            for (const le of z)
              le.removedNodes.length > 0 && oa(b);
        };
        ut(M, "handleFocusIn"), ut(j, "handleFocusOut"), ut(P, "handleMutations"), document.addEventListener("focusin", M), document.addEventListener("focusout", j);
        const K = new MutationObserver(P);
        return b && K.observe(b, { childList: !0, subtree: !0 }), () => {
          document.removeEventListener("focusin", M), document.removeEventListener("focusout", j), K.disconnect();
        };
      }
    }, [u, b, D.paused, C]), v.useEffect(() => {
      if (b) {
        eb.add(D);
        const M = document.activeElement;
        if (!b.contains(M)) {
          const P = new CustomEvent(lh, W1);
          b.addEventListener(lh, p), b.dispatchEvent(P), P.defaultPrevented || (wx(Mx(Qm(b)), { select: !0 }), document.activeElement === M && oa(b));
        }
        return () => {
          b.removeEventListener(lh, p);
          const P = b.ownerDocument, K = CustomEvent;
          setTimeout(() => {
            const z = new K(ih, W1);
            b.addEventListener(ih, x), b.dispatchEvent(z), z.defaultPrevented || oa(M ?? P.body, { select: !0 }), b.removeEventListener(ih, x), eb.remove(D);
          }, 0);
        };
      }
    }, [b, p, x, D]);
    const O = v.useCallback(
      (M) => {
        if (!s && !u || D.paused) return;
        const j = M.key === "Tab" && !M.altKey && !M.ctrlKey && !M.metaKey, P = document.activeElement;
        if (j && P) {
          const K = M.currentTarget, [z, Z] = Rx(K);
          z && Z ? !M.shiftKey && P === Z ? (M.preventDefault(), s && oa(z, { select: !0 })) : M.shiftKey && P === z && (M.preventDefault(), s && oa(Z, { select: !0 })) : P === K && M.preventDefault();
        }
      },
      [s, u, D.paused]
    );
    return /* @__PURE__ */ S.jsx(Ke.div, { tabIndex: -1, ...g, ref: w, onKeyDown: O });
  }, "FocusScope")
), Cx = v.createContext(null);
function $m({ registry: a, children: l }) {
  return a ? /* @__PURE__ */ S.jsx(Cx.Provider, { value: a, children: l }) : l;
}
ut($m, "FocusScopeBranchProvider");
function Fm() {
  const [a, l] = v.useState([]), r = v.useMemo(
    () => ({
      add: /* @__PURE__ */ ut((s) => l((u) => u.includes(s) ? u : [...u, s]), "add"),
      remove: /* @__PURE__ */ ut((s) => l((u) => u.filter((f) => f !== s)), "remove")
    }),
    []
  );
  return { nodes: a, registry: r };
}
ut(Fm, "useFocusScopeBranchRegistry");
function Ax(a) {
  const l = v.useContext(Cx);
  v.useEffect(() => {
    if (!(!a || !l))
      return l.add(a), () => l.remove(a);
  }, [a, l]);
}
ut(Ax, "useFocusScopeBranch");
function wx(a, { select: l = !1 } = {}) {
  const r = document.activeElement;
  for (const s of a)
    if (oa(s, { select: l }), document.activeElement !== r) return;
}
ut(wx, "focusFirst");
function Rx(a) {
  const l = Qm(a), r = kh(l, a), s = kh(l.reverse(), a);
  return [r, s];
}
ut(Rx, "getTabbableEdges");
function Qm(a) {
  const l = [], s = a.ownerDocument.createTreeWalker(a, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ ut((u) => {
      const f = u.tagName === "INPUT" && u.type === "hidden";
      return u.disabled || u.hidden || f ? NodeFilter.FILTER_SKIP : u.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; s.nextNode(); )
    l.push(s.currentNode);
  return l;
}
ut(Qm, "getTabbableCandidates");
function kh(a, l) {
  const r = typeof l.checkVisibility == "function" && l.checkVisibility({ checkVisibilityCSS: !0 });
  for (const s of a)
    if (!(r ? !s.checkVisibility({ checkVisibilityCSS: !0 }) : Nx(s, { upTo: l })))
      return s;
}
ut(kh, "findVisible");
function Nx(a, { upTo: l }) {
  if (getComputedStyle(a).visibility === "hidden") return !0;
  for (; a; ) {
    if (l !== void 0 && a === l) return !1;
    if (getComputedStyle(a).display === "none") return !0;
    a = a.parentElement;
  }
  return !1;
}
ut(Nx, "isHidden");
function Ox(a) {
  return a.tagName === "INPUT" && typeof a.select == "function";
}
ut(Ox, "isSelectableInput");
function oa(a, { select: l = !1 } = {}) {
  if (a && a.focus) {
    const s = (a.ownerDocument ?? document).activeElement;
    a.focus({ preventScroll: !0 }), a !== s && Ox(a) && l && a.select();
  }
}
ut(oa, "focus");
var eb = Dx();
function Dx() {
  let a = [];
  return {
    add(l) {
      const r = a[0];
      l !== r && r?.pause(), a = Gh(a, l), a.unshift(l);
    },
    remove(l) {
      a = Gh(a, l), a[0]?.resume();
    }
  };
}
ut(Dx, "createFocusScopesStack");
function Gh(a, l) {
  const r = [...a], s = r.indexOf(l);
  return s !== -1 && r.splice(s, 1), r;
}
ut(Gh, "arrayRemove");
function Mx(a) {
  return a.filter((l) => l.tagName !== "A");
}
ut(Mx, "removeLinks");
var gD = Object.defineProperty, vD = (a, l) => gD(a, "name", { value: l, configurable: !0 }), _x = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ vD(function(l, r) {
    const { container: s, ...u } = l, [f, d] = v.useState(!1);
    Mt(() => d(!0), []);
    const h = s || f && globalThis?.document?.body;
    return h ? Vu.createPortal(/* @__PURE__ */ S.jsx(Ke.div, { ...u, ref: r }), h) : null;
  }, "Portal")
), yD = Object.defineProperty, Im = (a, l) => yD(a, "name", { value: l, configurable: !0 }), cu = 0, Pi = null;
function bD(a) {
  return Gu(), a.children;
}
Im(bD, "FocusGuards");
function Gu() {
  v.useEffect(() => {
    Pi || (Pi = { start: Xh(), end: Xh() });
    const { start: a, end: l } = Pi;
    return document.body.firstElementChild !== a && document.body.insertAdjacentElement("afterbegin", a), document.body.lastElementChild !== l && document.body.insertAdjacentElement("beforeend", l), cu++, () => {
      cu === 1 && (Pi?.start.remove(), Pi?.end.remove(), Pi = null), cu = Math.max(0, cu - 1);
    };
  }, []);
}
Im(Gu, "useFocusGuards");
function Xh() {
  const a = document.createElement("span");
  return a.setAttribute("data-radix-focus-guard", ""), a.tabIndex = 0, a.style.outline = "none", a.style.opacity = "0", a.style.position = "fixed", a.style.pointerEvents = "none", a;
}
Im(Xh, "createFocusGuard");
var qn = function() {
  return qn = Object.assign || function(l) {
    for (var r, s = 1, u = arguments.length; s < u; s++) {
      r = arguments[s];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (l[f] = r[f]);
    }
    return l;
  }, qn.apply(this, arguments);
};
function jx(a, l) {
  var r = {};
  for (var s in a) Object.prototype.hasOwnProperty.call(a, s) && l.indexOf(s) < 0 && (r[s] = a[s]);
  if (a != null && typeof Object.getOwnPropertySymbols == "function")
    for (var u = 0, s = Object.getOwnPropertySymbols(a); u < s.length; u++)
      l.indexOf(s[u]) < 0 && Object.prototype.propertyIsEnumerable.call(a, s[u]) && (r[s[u]] = a[s[u]]);
  return r;
}
function SD(a, l, r) {
  if (r || arguments.length === 2) for (var s = 0, u = l.length, f; s < u; s++)
    (f || !(s in l)) && (f || (f = Array.prototype.slice.call(l, 0, s)), f[s] = l[s]);
  return a.concat(f || Array.prototype.slice.call(l));
}
var xu = "right-scroll-bar-position", Eu = "width-before-scroll-bar", xD = "with-scroll-bars-hidden", ED = "--removed-body-scroll-bar-size";
function rh(a, l) {
  return typeof a == "function" ? a(l) : a && (a.current = l), a;
}
function TD(a, l) {
  var r = v.useState(function() {
    return {
      // value
      value: a,
      // last callback
      callback: l,
      // "memoized" public interface
      facade: {
        get current() {
          return r.value;
        },
        set current(s) {
          var u = r.value;
          u !== s && (r.value = s, r.callback(s, u));
        }
      }
    };
  })[0];
  return r.callback = l, r.facade;
}
var CD = typeof window < "u" ? v.useLayoutEffect : v.useEffect, tb = /* @__PURE__ */ new WeakMap();
function AD(a, l) {
  var r = TD(null, function(s) {
    return a.forEach(function(u) {
      return rh(u, s);
    });
  });
  return CD(function() {
    var s = tb.get(r);
    if (s) {
      var u = new Set(s), f = new Set(a), d = r.current;
      u.forEach(function(h) {
        f.has(h) || rh(h, null);
      }), f.forEach(function(h) {
        u.has(h) || rh(h, d);
      });
    }
    tb.set(r, a);
  }, [a]), r;
}
function wD(a) {
  return a;
}
function RD(a, l) {
  l === void 0 && (l = wD);
  var r = [], s = !1, u = {
    read: function() {
      if (s)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return r.length ? r[r.length - 1] : a;
    },
    useMedium: function(f) {
      var d = l(f, s);
      return r.push(d), function() {
        r = r.filter(function(h) {
          return h !== d;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (s = !0; r.length; ) {
        var d = r;
        r = [], d.forEach(f);
      }
      r = {
        push: function(h) {
          return f(h);
        },
        filter: function() {
          return r;
        }
      };
    },
    assignMedium: function(f) {
      s = !0;
      var d = [];
      if (r.length) {
        var h = r;
        r = [], h.forEach(f), d = r;
      }
      var g = function() {
        var y = d;
        d = [], y.forEach(f);
      }, b = function() {
        return Promise.resolve().then(g);
      };
      b(), r = {
        push: function(y) {
          d.push(y), b();
        },
        filter: function(y) {
          return d = d.filter(y), r;
        }
      };
    }
  };
  return u;
}
function ND(a) {
  a === void 0 && (a = {});
  var l = RD(null);
  return l.options = qn({ async: !0, ssr: !1 }, a), l;
}
var zx = function(a) {
  var l = a.sideCar, r = jx(a, ["sideCar"]);
  if (!l)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var s = l.read();
  if (!s)
    throw new Error("Sidecar medium not found");
  return v.createElement(s, qn({}, r));
};
zx.isSideCarExport = !0;
function OD(a, l) {
  return a.useMedium(l), zx;
}
var Ux = ND(), sh = function() {
}, Xu = v.forwardRef(function(a, l) {
  var r = v.useRef(null), s = v.useState({
    onScrollCapture: sh,
    onWheelCapture: sh,
    onTouchMoveCapture: sh
  }), u = s[0], f = s[1], d = a.forwardProps, h = a.children, g = a.className, b = a.removeScrollBar, y = a.enabled, p = a.shards, x = a.sideCar, T = a.noRelative, w = a.noIsolation, A = a.inert, C = a.allowPinchZoom, D = a.as, O = D === void 0 ? "div" : D, M = a.gapMode, j = jx(a, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), P = x, K = AD([r, l]), z = qn(qn({}, j), u);
  return v.createElement(
    v.Fragment,
    null,
    y && v.createElement(P, { sideCar: Ux, removeScrollBar: b, shards: p, noRelative: T, noIsolation: w, inert: A, setCallbacks: f, allowPinchZoom: !!C, lockRef: r, gapMode: M }),
    d ? v.cloneElement(v.Children.only(h), qn(qn({}, z), { ref: K })) : v.createElement(O, qn({}, z, { className: g, ref: K }), h)
  );
});
Xu.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
Xu.classNames = {
  fullWidth: Eu,
  zeroRight: xu
};
var DD = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function MD() {
  if (!document)
    return null;
  var a = document.createElement("style");
  a.type = "text/css";
  var l = DD();
  return l && a.setAttribute("nonce", l), a;
}
function _D(a, l) {
  a.styleSheet ? a.styleSheet.cssText = l : a.appendChild(document.createTextNode(l));
}
function jD(a) {
  var l = document.head || document.getElementsByTagName("head")[0];
  l.appendChild(a);
}
var zD = function() {
  var a = 0, l = null;
  return {
    add: function(r) {
      a == 0 && (l = MD()) && (_D(l, r), jD(l)), a++;
    },
    remove: function() {
      a--, !a && l && (l.parentNode && l.parentNode.removeChild(l), l = null);
    }
  };
}, UD = function() {
  var a = zD();
  return function(l, r) {
    v.useEffect(function() {
      return a.add(l), function() {
        a.remove();
      };
    }, [l && r]);
  };
}, Bx = function() {
  var a = UD(), l = function(r) {
    var s = r.styles, u = r.dynamic;
    return a(s, u), null;
  };
  return l;
}, BD = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, oh = function(a) {
  return parseInt(a || "", 10) || 0;
}, LD = function(a) {
  var l = window.getComputedStyle(document.body), r = l[a === "padding" ? "paddingLeft" : "marginLeft"], s = l[a === "padding" ? "paddingTop" : "marginTop"], u = l[a === "padding" ? "paddingRight" : "marginRight"];
  return [oh(r), oh(s), oh(u)];
}, HD = function(a) {
  if (a === void 0 && (a = "margin"), typeof window > "u")
    return BD;
  var l = LD(a), r = document.documentElement.clientWidth, s = window.innerWidth;
  return {
    left: l[0],
    top: l[1],
    right: l[2],
    gap: Math.max(0, s - r + l[2] - l[0])
  };
}, VD = Bx(), er = "data-scroll-locked", qD = function(a, l, r, s) {
  var u = a.left, f = a.top, d = a.right, h = a.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(xD, ` {
   overflow: hidden `).concat(s, `;
   padding-right: `).concat(h, "px ").concat(s, `;
  }
  body[`).concat(er, `] {
    overflow: hidden `).concat(s, `;
    overscroll-behavior: contain;
    `).concat([
    l && "position: relative ".concat(s, ";"),
    r === "margin" && `
    padding-left: `.concat(u, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(d, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(s, `;
    `),
    r === "padding" && "padding-right: ".concat(h, "px ").concat(s, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(xu, ` {
    right: `).concat(h, "px ").concat(s, `;
  }
  
  .`).concat(Eu, ` {
    margin-right: `).concat(h, "px ").concat(s, `;
  }
  
  .`).concat(xu, " .").concat(xu, ` {
    right: 0 `).concat(s, `;
  }
  
  .`).concat(Eu, " .").concat(Eu, ` {
    margin-right: 0 `).concat(s, `;
  }
  
  body[`).concat(er, `] {
    `).concat(ED, ": ").concat(h, `px;
  }
`);
}, nb = function() {
  var a = parseInt(document.body.getAttribute(er) || "0", 10);
  return isFinite(a) ? a : 0;
}, YD = function() {
  v.useEffect(function() {
    return document.body.setAttribute(er, (nb() + 1).toString()), function() {
      var a = nb() - 1;
      a <= 0 ? document.body.removeAttribute(er) : document.body.setAttribute(er, a.toString());
    };
  }, []);
}, PD = function(a) {
  var l = a.noRelative, r = a.noImportant, s = a.gapMode, u = s === void 0 ? "margin" : s;
  YD();
  var f = v.useMemo(function() {
    return HD(u);
  }, [u]);
  return v.createElement(VD, { styles: qD(f, !l, u, r ? "" : "!important") });
}, Kh = !1;
if (typeof window < "u")
  try {
    var fu = Object.defineProperty({}, "passive", {
      get: function() {
        return Kh = !0, !0;
      }
    });
    window.addEventListener("test", fu, fu), window.removeEventListener("test", fu, fu);
  } catch {
    Kh = !1;
  }
var ki = Kh ? { passive: !1 } : !1, kD = function(a) {
  return a.tagName === "TEXTAREA";
}, Lx = function(a, l) {
  if (!(a instanceof Element))
    return !1;
  var r = window.getComputedStyle(a);
  return (
    // not-not-scrollable
    r[l] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !kD(a) && r[l] === "visible")
  );
}, GD = function(a) {
  return Lx(a, "overflowY");
}, XD = function(a) {
  return Lx(a, "overflowX");
}, ab = function(a, l) {
  var r = l.ownerDocument, s = l;
  do {
    typeof ShadowRoot < "u" && s instanceof ShadowRoot && (s = s.host);
    var u = Hx(a, s);
    if (u) {
      var f = Vx(a, s), d = f[1], h = f[2];
      if (d > h)
        return !0;
    }
    s = s.parentNode;
  } while (s && s !== r.body);
  return !1;
}, KD = function(a) {
  var l = a.scrollTop, r = a.scrollHeight, s = a.clientHeight;
  return [
    l,
    r,
    s
  ];
}, ZD = function(a) {
  var l = a.scrollLeft, r = a.scrollWidth, s = a.clientWidth;
  return [
    l,
    r,
    s
  ];
}, Hx = function(a, l) {
  return a === "v" ? GD(l) : XD(l);
}, Vx = function(a, l) {
  return a === "v" ? KD(l) : ZD(l);
}, $D = function(a, l) {
  return a === "h" && l === "rtl" ? -1 : 1;
}, FD = function(a, l, r, s, u) {
  var f = $D(a, window.getComputedStyle(l).direction), d = f * s, h = r.target, g = l.contains(h), b = !1, y = d > 0, p = 0, x = 0;
  do {
    if (!h)
      break;
    var T = Vx(a, h), w = T[0], A = T[1], C = T[2], D = A - C - f * w;
    (w || D) && Hx(a, h) && (p += D, x += w);
    var O = h.parentNode;
    h = O && O.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? O.host : O;
  } while (
    // portaled content
    !g && h !== document.body || // self content
    g && (l.contains(h) || l === h)
  );
  return (y && Math.abs(p) < 1 || !y && Math.abs(x) < 1) && (b = !0), b;
}, du = function(a) {
  return "changedTouches" in a ? [a.changedTouches[0].clientX, a.changedTouches[0].clientY] : [0, 0];
}, lb = function(a) {
  return [a.deltaX, a.deltaY];
}, ib = function(a) {
  return a && "current" in a ? a.current : a;
}, QD = function(a, l) {
  return a[0] === l[0] && a[1] === l[1];
}, ID = function(a) {
  return `
  .block-interactivity-`.concat(a, ` {pointer-events: none;}
  .allow-interactivity-`).concat(a, ` {pointer-events: all;}
`);
}, JD = 0, Gi = [];
function WD(a) {
  var l = v.useRef([]), r = v.useRef([0, 0]), s = v.useRef(), u = v.useState(JD++)[0], f = v.useState(Bx)[0], d = v.useRef(a);
  v.useEffect(function() {
    d.current = a;
  }, [a]), v.useEffect(function() {
    if (a.inert) {
      document.body.classList.add("block-interactivity-".concat(u));
      var A = SD([a.lockRef.current], (a.shards || []).map(ib), !0).filter(Boolean);
      return A.forEach(function(C) {
        return C.classList.add("allow-interactivity-".concat(u));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(u)), A.forEach(function(C) {
          return C.classList.remove("allow-interactivity-".concat(u));
        });
      };
    }
  }, [a.inert, a.lockRef.current, a.shards]);
  var h = v.useCallback(function(A, C) {
    if ("touches" in A && A.touches.length === 2 || A.type === "wheel" && A.ctrlKey)
      return !d.current.allowPinchZoom;
    var D = du(A), O = r.current, M = "deltaX" in A ? A.deltaX : O[0] - D[0], j = "deltaY" in A ? A.deltaY : O[1] - D[1], P, K = A.target, z = Math.abs(M) > Math.abs(j) ? "h" : "v";
    if ("touches" in A && z === "h" && K.type === "range")
      return !1;
    var Z = window.getSelection(), le = Z && Z.anchorNode, ee = le ? le === K || le.contains(K) : !1;
    if (ee)
      return !1;
    var se = ab(z, K);
    if (!se)
      return !0;
    if (se ? P = z : (P = z === "v" ? "h" : "v", se = ab(z, K)), !se)
      return !1;
    if (!s.current && "changedTouches" in A && (M || j) && (s.current = P), !P)
      return !0;
    var te = s.current || P;
    return FD(te, C, A, te === "h" ? M : j);
  }, []), g = v.useCallback(function(A) {
    var C = A;
    if (!(!Gi.length || Gi[Gi.length - 1] !== f)) {
      var D = "deltaY" in C ? lb(C) : du(C), O = l.current.filter(function(P) {
        return P.name === C.type && (P.target === C.target || C.target === P.shadowParent) && QD(P.delta, D);
      })[0];
      if (O && O.should) {
        C.cancelable && C.preventDefault();
        return;
      }
      if (!O) {
        var M = (d.current.shards || []).map(ib).filter(Boolean).filter(function(P) {
          return P.contains(C.target);
        }), j = M.length > 0 ? h(C, M[0]) : !d.current.noIsolation;
        j && C.cancelable && C.preventDefault();
      }
    }
  }, []), b = v.useCallback(function(A, C, D, O) {
    var M = { name: A, delta: C, target: D, should: O, shadowParent: eM(D) };
    l.current.push(M), setTimeout(function() {
      l.current = l.current.filter(function(j) {
        return j !== M;
      });
    }, 1);
  }, []), y = v.useCallback(function(A) {
    r.current = du(A), s.current = void 0;
  }, []), p = v.useCallback(function(A) {
    b(A.type, lb(A), A.target, h(A, a.lockRef.current));
  }, []), x = v.useCallback(function(A) {
    b(A.type, du(A), A.target, h(A, a.lockRef.current));
  }, []);
  v.useEffect(function() {
    return Gi.push(f), a.setCallbacks({
      onScrollCapture: p,
      onWheelCapture: p,
      onTouchMoveCapture: x
    }), document.addEventListener("wheel", g, ki), document.addEventListener("touchmove", g, ki), document.addEventListener("touchstart", y, ki), function() {
      Gi = Gi.filter(function(A) {
        return A !== f;
      }), document.removeEventListener("wheel", g, ki), document.removeEventListener("touchmove", g, ki), document.removeEventListener("touchstart", y, ki);
    };
  }, []);
  var T = a.removeScrollBar, w = a.inert;
  return v.createElement(
    v.Fragment,
    null,
    w ? v.createElement(f, { styles: ID(u) }) : null,
    T ? v.createElement(PD, { noRelative: a.noRelative, gapMode: a.gapMode }) : null
  );
}
function eM(a) {
  for (var l = null; a !== null; )
    a instanceof ShadowRoot && (l = a.host, a = a.host), a = a.parentNode;
  return l;
}
const tM = OD(Ux, WD);
var Jm = v.forwardRef(function(a, l) {
  return v.createElement(Xu, qn({}, a, { ref: l, sideCar: tM }));
});
Jm.classNames = Xu.classNames;
var nM = function(a) {
  if (typeof document > "u")
    return null;
  var l = Array.isArray(a) ? a[0] : a;
  return l.ownerDocument.body;
}, Xi = /* @__PURE__ */ new WeakMap(), hu = /* @__PURE__ */ new WeakMap(), mu = {}, uh = 0, qx = function(a) {
  return a && (a.host || qx(a.parentNode));
}, aM = function(a, l) {
  return l.map(function(r) {
    if (a.contains(r))
      return r;
    var s = qx(r);
    return s && a.contains(s) ? s : (console.error("aria-hidden", r, "in not contained inside", a, ". Doing nothing"), null);
  }).filter(function(r) {
    return !!r;
  });
}, lM = function(a, l, r, s) {
  var u = aM(l, Array.isArray(a) ? a : [a]);
  mu[r] || (mu[r] = /* @__PURE__ */ new WeakMap());
  var f = mu[r], d = [], h = /* @__PURE__ */ new Set(), g = new Set(u), b = function(p) {
    !p || h.has(p) || (h.add(p), b(p.parentNode));
  };
  u.forEach(b);
  var y = function(p) {
    !p || g.has(p) || Array.prototype.forEach.call(p.children, function(x) {
      if (h.has(x))
        y(x);
      else
        try {
          var T = x.getAttribute(s), w = T !== null && T !== "false", A = (Xi.get(x) || 0) + 1, C = (f.get(x) || 0) + 1;
          Xi.set(x, A), f.set(x, C), d.push(x), A === 1 && w && hu.set(x, !0), C === 1 && x.setAttribute(r, "true"), w || x.setAttribute(s, "true");
        } catch (D) {
          console.error("aria-hidden: cannot operate on ", x, D);
        }
    });
  };
  return y(l), h.clear(), uh++, function() {
    d.forEach(function(p) {
      var x = Xi.get(p) - 1, T = f.get(p) - 1;
      Xi.set(p, x), f.set(p, T), x || (hu.has(p) || p.removeAttribute(s), hu.delete(p)), T || p.removeAttribute(r);
    }), uh--, uh || (Xi = /* @__PURE__ */ new WeakMap(), Xi = /* @__PURE__ */ new WeakMap(), hu = /* @__PURE__ */ new WeakMap(), mu = {});
  };
}, Yx = function(a, l, r) {
  r === void 0 && (r = "data-aria-hidden");
  var s = Array.from(Array.isArray(a) ? a : [a]), u = nM(a);
  return u ? (s.push.apply(s, Array.from(u.querySelectorAll("[aria-live], script"))), lM(s, u, r, "aria-hidden")) : function() {
    return null;
  };
}, iM = Object.defineProperty, Yt = (a, l) => iM(a, "name", { value: l, configurable: !0 }), Wm = "Dialog", [Px, kx] = /* @__PURE__ */ yn(Wm), [rM, An] = Px(Wm), Gx = /* @__PURE__ */ Yt((a) => {
  const {
    __scopeDialog: l,
    children: r,
    open: s,
    defaultOpen: u,
    onOpenChange: f,
    modal: d = !0
  } = a, h = v.useRef(null), g = v.useRef(null), { nodes: b, registry: y } = Fm(), [p, x] = $l({
    prop: s,
    defaultProp: u ?? !1,
    onChange: f,
    caller: Wm
  }), [T, w] = v.useState(0), [A, C] = v.useState(0);
  return /* @__PURE__ */ S.jsx(
    rM,
    {
      scope: l,
      triggerRef: h,
      contentRef: g,
      contentId: ua(),
      titleId: ua(),
      descriptionId: ua(),
      titlePresent: T > 0,
      descriptionPresent: A > 0,
      setTitleCount: w,
      setDescriptionCount: C,
      open: p,
      onOpenChange: x,
      onOpenToggle: v.useCallback(() => x((D) => !D), [x]),
      modal: d,
      branchNodes: b,
      branchRegistry: y,
      children: r
    }
  );
}, "Dialog"), sM = "DialogTrigger", Xx = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Yt(function(l, r) {
    const { __scopeDialog: s, ...u } = l, f = An(sM, s), d = ke(r, f.triggerRef);
    return /* @__PURE__ */ S.jsx(
      Ke.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": Ku(f.open),
        ...u,
        ref: d,
        onClick: je(l.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), Kx = "DialogPortal", [oM, Zx] = Px(Kx, {
  forceMount: void 0
}), $x = /* @__PURE__ */ Yt((a) => {
  const { __scopeDialog: l, forceMount: r, children: s, container: u } = a, f = An(Kx, l);
  return /* @__PURE__ */ S.jsx(oM, { scope: l, forceMount: r, children: v.Children.map(s, (d) => /* @__PURE__ */ S.jsx(or, { present: r || f.open, children: /* @__PURE__ */ S.jsx(_x, { asChild: !0, container: u, children: d }) })) });
}, "DialogPortal"), Zh = "DialogOverlay", Fx = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Yt(function(l, r) {
    const s = Zx(Zh, l.__scopeDialog), { forceMount: u = s.forceMount, ...f } = l, d = An(Zh, l.__scopeDialog);
    return d.modal ? /* @__PURE__ */ S.jsx(or, { present: u || d.open, children: /* @__PURE__ */ S.jsx(cM, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), uM = /* @__PURE__ */ ma("DialogOverlay.RemoveScroll"), cM = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(l, r) {
    const { __scopeDialog: s, ...u } = l, f = An(Zh, s), d = Sx(), h = ke(r, d);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ S.jsx(
        Jm,
        {
          as: uM,
          allowPinchZoom: !0,
          shards: v.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((g) => ({ current: g }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ S.jsx(
            Ke.div,
            {
              "data-state": Ku(f.open),
              ...u,
              ref: h,
              style: { pointerEvents: "auto", ...u.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), bs = "DialogContent", Qx = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Yt(function(l, r) {
    const s = Zx(bs, l.__scopeDialog), { forceMount: u = s.forceMount, ...f } = l, d = An(bs, l.__scopeDialog);
    return /* @__PURE__ */ S.jsx(or, { present: u || d.open, children: d.modal ? /* @__PURE__ */ S.jsx(fM, { ...f, ref: r }) : /* @__PURE__ */ S.jsx(dM, { ...f, ref: r }) });
  }, "DialogContent")
), fM = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(l, r) {
    const s = An(bs, l.__scopeDialog), u = v.useRef(null), f = ke(r, s.contentRef, u);
    return v.useEffect(() => {
      const d = u.current;
      if (d) return Yx(d);
    }, []), /* @__PURE__ */ S.jsx(
      Ix,
      {
        ...l,
        ref: f,
        trapFocus: s.open,
        disableOutsidePointerEvents: s.open,
        onCloseAutoFocus: je(l.onCloseAutoFocus, (d) => {
          d.preventDefault(), s.triggerRef.current?.focus();
        }),
        onPointerDownOutside: je(l.onPointerDownOutside, (d) => {
          const h = d.detail.originalEvent, g = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || g) && d.preventDefault();
        }),
        onFocusOutside: je(
          l.onFocusOutside,
          (d) => d.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), dM = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(l, r) {
    const s = An(bs, l.__scopeDialog), u = v.useRef(!1), f = v.useRef(!1);
    return /* @__PURE__ */ S.jsx(
      Ix,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (d) => {
          l.onCloseAutoFocus?.(d), d.defaultPrevented || (u.current || s.triggerRef.current?.focus(), d.preventDefault()), u.current = !1, f.current = !1;
        },
        onInteractOutside: (d) => {
          l.onInteractOutside?.(d), d.defaultPrevented || (u.current = !0, d.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = d.target;
          s.triggerRef.current?.contains(h) && d.preventDefault(), d.detail.originalEvent.type === "focusin" && f.current && d.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), Ix = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(l, r) {
    const {
      __scopeDialog: s,
      trapFocus: u,
      onOpenAutoFocus: f,
      onCloseAutoFocus: d,
      "aria-describedby": h,
      children: g,
      ...b
    } = l, y = An(bs, s);
    return Gu(), /* @__PURE__ */ S.jsx($m, { registry: y.branchRegistry, children: /* @__PURE__ */ S.jsx(
      Tx,
      {
        asChild: !0,
        loop: !0,
        trapped: u,
        branches: y.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: d,
        children: /* @__PURE__ */ S.jsx(
          bx,
          {
            role: "dialog",
            id: y.contentId,
            "aria-labelledby": y.titlePresent ? y.titleId : void 0,
            "aria-describedby": y.descriptionPresent ? eE(h, y.descriptionId) : h,
            "data-state": Ku(y.open),
            ...b,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => y.onOpenChange(!1),
            children: g
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), Jx = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Yt(function(l, r) {
    const { __scopeDialog: s, ...u } = l, f = An("DialogTitle", s), { setTitleCount: d } = f;
    return Mt(() => (d((h) => h + 1), () => d((h) => h - 1)), [d]), /* @__PURE__ */ S.jsx(Ke.h2, { id: f.titleId, ...u, ref: r });
  }, "DialogTitle")
), Wx = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Yt(function(l, r) {
    const { __scopeDialog: s, ...u } = l, f = An("DialogDescription", s), { setDescriptionCount: d } = f;
    return Mt(() => (d((h) => h + 1), () => d((h) => h - 1)), [d]), /* @__PURE__ */ S.jsx(Ke.p, { id: f.descriptionId, ...u, ref: r });
  }, "DialogDescription")
), hM = "DialogClose", ep = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Yt(function(l, r) {
    const { __scopeDialog: s, ...u } = l, f = An(hM, s);
    return /* @__PURE__ */ S.jsx(
      Ke.button,
      {
        type: "button",
        ...u,
        ref: r,
        onClick: je(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function eE(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const r of a)
    if (typeof r == "string")
      for (const s of String(r).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
Yt(eE, "concatAriaDescribedby");
function Ku(a) {
  return a ? "open" : "closed";
}
Yt(Ku, "getState");
var mM = Object.defineProperty, va = (a, l) => mM(a, "name", { value: l, configurable: !0 }), pM = "AlertDialog", [gM, hz] = /* @__PURE__ */ yn(pM, [
  kx
]), ya = kx(), vM = /* @__PURE__ */ va((a) => {
  const { __scopeAlertDialog: l, ...r } = a, s = ya(l);
  return /* @__PURE__ */ S.jsx(Gx, { ...s, ...r, modal: !0 });
}, "AlertDialog"), yM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, ...u } = l, f = ya(s);
    return /* @__PURE__ */ S.jsx(Xx, { ...f, ...u, ref: r });
  }, "AlertDialogTrigger")
), bM = /* @__PURE__ */ va((a) => {
  const { __scopeAlertDialog: l, ...r } = a, s = ya(l);
  return /* @__PURE__ */ S.jsx($x, { ...s, ...r });
}, "AlertDialogPortal"), SM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, ...u } = l, f = ya(s);
    return /* @__PURE__ */ S.jsx(Fx, { ...f, ...u, ref: r });
  }, "AlertDialogOverlay")
), xM = "AlertDialogContent", [EM, TM] = gM(xM), CM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, children: u, ...f } = l, d = ya(s), h = v.useRef(null), g = ke(r, h), b = v.useRef(null);
    return /* @__PURE__ */ S.jsx(EM, { scope: s, cancelRef: b, children: /* @__PURE__ */ S.jsx(
      Qx,
      {
        role: "alertdialog",
        ...d,
        ...f,
        ref: g,
        onOpenAutoFocus: je(f.onOpenAutoFocus, (y) => {
          y.preventDefault(), b.current?.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (y) => y.preventDefault(),
        onInteractOutside: (y) => y.preventDefault(),
        children: u
      }
    ) });
  }, "AlertDialogContent")
), AM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, ...u } = l, f = ya(s);
    return /* @__PURE__ */ S.jsx(Jx, { ...f, ...u, ref: r });
  }, "AlertDialogTitle")
), wM = v.forwardRef(/* @__PURE__ */ va(function(l, r) {
  const { __scopeAlertDialog: s, ...u } = l, f = ya(s);
  return /* @__PURE__ */ S.jsx(Wx, { ...f, ...u, ref: r });
}, "AlertDialogDescription")), RM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, ...u } = l, f = ya(s);
    return /* @__PURE__ */ S.jsx(ep, { ...f, ...u, ref: r });
  }, "AlertDialogAction")
), NM = "AlertDialogCancel", OM = v.forwardRef(
  /* @__PURE__ */ va(function(l, r) {
    const { __scopeAlertDialog: s, ...u } = l, { cancelRef: f } = TM(NM, s), d = ya(s), h = ke(r, f);
    return /* @__PURE__ */ S.jsx(ep, { ...d, ...u, ref: h });
  }, "AlertDialogCancel")
), DM = Object.defineProperty, MM = (a, l) => DM(a, "name", { value: l, configurable: !0 });
function Zu(a) {
  const [l, r] = v.useState(void 0);
  return Mt(() => {
    if (a) {
      r({ width: a.offsetWidth, height: a.offsetHeight });
      let s = 0;
      const u = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const d = f[0];
        window.cancelAnimationFrame(s), s = window.requestAnimationFrame(() => {
          let h, g;
          if ("borderBoxSize" in d) {
            const b = d.borderBoxSize, y = Array.isArray(b) ? b[0] : b;
            h = y.inlineSize, g = y.blockSize;
          } else
            h = a.offsetWidth, g = a.offsetHeight;
          r({ width: h, height: g });
        });
      });
      return u.observe(a, { box: "border-box" }), () => {
        window.cancelAnimationFrame(s), u.unobserve(a);
      };
    } else
      r(void 0);
  }, [a]), l;
}
MM(Zu, "useSize");
const _M = ["top", "right", "bottom", "left"], tl = Math.min, ca = Math.max, ju = Math.round, pu = Math.floor, fa = (a) => ({
  x: a,
  y: a
}), jM = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function tE(a, l, r) {
  return ca(a, tl(l, r));
}
function ga(a, l) {
  return typeof a == "function" ? a(l) : a;
}
function nl(a) {
  return a.split("-")[0];
}
function ur(a) {
  return a.split("-")[1];
}
function tp(a) {
  return a === "x" ? "y" : "x";
}
function np(a) {
  return a === "y" ? "height" : "width";
}
function Yn(a) {
  const l = a[0];
  return l === "t" || l === "b" ? "y" : "x";
}
function ap(a) {
  return tp(Yn(a));
}
function zM(a, l, r) {
  r === void 0 && (r = !1);
  const s = ur(a), u = ap(a), f = np(u);
  let d = u === "x" ? s === (r ? "end" : "start") ? "right" : "left" : s === "start" ? "bottom" : "top";
  return l.reference[f] > l.floating[f] && (d = zu(d)), [d, zu(d)];
}
function UM(a) {
  const l = zu(a);
  return [$h(a), l, $h(l)];
}
function $h(a) {
  return a.includes("start") ? a.replace("start", "end") : a.replace("end", "start");
}
const rb = ["left", "right"], sb = ["right", "left"], BM = ["top", "bottom"], LM = ["bottom", "top"];
function HM(a, l, r) {
  switch (a) {
    case "top":
    case "bottom":
      return r ? l ? sb : rb : l ? rb : sb;
    case "left":
    case "right":
      return l ? BM : LM;
    default:
      return [];
  }
}
function VM(a, l, r, s) {
  const u = ur(a);
  let f = HM(nl(a), r === "start", s);
  return u && (f = f.map((d) => d + "-" + u), l && (f = f.concat(f.map($h)))), f;
}
function zu(a) {
  const l = nl(a);
  return jM[l] + a.slice(l.length);
}
function qM(a) {
  var l, r, s, u;
  return {
    top: (l = a.top) != null ? l : 0,
    right: (r = a.right) != null ? r : 0,
    bottom: (s = a.bottom) != null ? s : 0,
    left: (u = a.left) != null ? u : 0
  };
}
function nE(a) {
  return typeof a != "number" ? qM(a) : {
    top: a,
    right: a,
    bottom: a,
    left: a
  };
}
function Uu(a) {
  const {
    x: l,
    y: r,
    width: s,
    height: u
  } = a;
  return {
    width: s,
    height: u,
    top: r,
    left: l,
    right: l + s,
    bottom: r + u,
    x: l,
    y: r
  };
}
function ob(a, l, r) {
  let {
    reference: s,
    floating: u
  } = a;
  const f = Yn(l), d = ap(l), h = np(d), g = nl(l), b = f === "y", y = s.x + s.width / 2 - u.width / 2, p = s.y + s.height / 2 - u.height / 2, x = s[h] / 2 - u[h] / 2;
  let T;
  switch (g) {
    case "top":
      T = {
        x: y,
        y: s.y - u.height
      };
      break;
    case "bottom":
      T = {
        x: y,
        y: s.y + s.height
      };
      break;
    case "right":
      T = {
        x: s.x + s.width,
        y: p
      };
      break;
    case "left":
      T = {
        x: s.x - u.width,
        y: p
      };
      break;
    default:
      T = {
        x: s.x,
        y: s.y
      };
  }
  const w = ur(l);
  return w && (T[d] += x * (w === "end" ? 1 : -1) * (r && b ? -1 : 1)), T;
}
async function YM(a, l) {
  var r;
  l === void 0 && (l = {});
  const {
    x: s,
    y: u,
    platform: f,
    rects: d,
    elements: h,
    strategy: g
  } = a, {
    boundary: b = "clippingAncestors",
    rootBoundary: y = "viewport",
    elementContext: p = "floating",
    altBoundary: x = !1,
    padding: T = 0
  } = ga(l, a), w = nE(T), C = h[x ? p === "floating" ? "reference" : "floating" : p], D = Uu(await f.getClippingRect({
    element: (r = await (f.isElement == null ? void 0 : f.isElement(C))) == null || r ? C : C.contextElement || await (f.getDocumentElement == null ? void 0 : f.getDocumentElement(h.floating)),
    boundary: b,
    rootBoundary: y,
    strategy: g
  })), O = p === "floating" ? {
    x: s,
    y: u,
    width: d.floating.width,
    height: d.floating.height
  } : d.reference, M = await (f.getOffsetParent == null ? void 0 : f.getOffsetParent(h.floating)), j = await (f.isElement == null ? void 0 : f.isElement(M)) && await (f.getScale == null ? void 0 : f.getScale(M)) || {
    x: 1,
    y: 1
  }, P = Uu(f.convertOffsetParentRelativeRectToViewportRelativeRect ? await f.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: h,
    rect: O,
    offsetParent: M,
    strategy: g
  }) : O);
  return {
    top: (D.top - P.top + w.top) / j.y,
    bottom: (P.bottom - D.bottom + w.bottom) / j.y,
    left: (D.left - P.left + w.left) / j.x,
    right: (P.right - D.right + w.right) / j.x
  };
}
const PM = 50, kM = async (a, l, r) => {
  const {
    placement: s = "bottom",
    strategy: u = "absolute",
    middleware: f = [],
    platform: d
  } = r, h = d.detectOverflow ? d : {
    ...d,
    detectOverflow: YM
  }, g = await (d.isRTL == null ? void 0 : d.isRTL(l));
  let b = await d.getElementRects({
    reference: a,
    floating: l,
    strategy: u
  }), {
    x: y,
    y: p
  } = ob(b, s, g), x = s, T = 0;
  const w = {};
  for (let A = 0; A < f.length; A++) {
    const C = f[A];
    if (!C)
      continue;
    const {
      name: D,
      fn: O
    } = C, {
      x: M,
      y: j,
      data: P,
      reset: K
    } = await O({
      x: y,
      y: p,
      initialPlacement: s,
      placement: x,
      strategy: u,
      middlewareData: w,
      rects: b,
      platform: h,
      elements: {
        reference: a,
        floating: l
      }
    });
    y = M ?? y, p = j ?? p, w[D] = {
      ...w[D],
      ...P
    }, K && T < PM && (T++, typeof K == "object" && (K.placement && (x = K.placement), K.rects && (b = K.rects === !0 ? await d.getElementRects({
      reference: a,
      floating: l,
      strategy: u
    }) : K.rects), {
      x: y,
      y: p
    } = ob(b, x, g)), A = -1);
  }
  return {
    x: y,
    y: p,
    placement: x,
    strategy: u,
    middlewareData: w
  };
}, GM = (a) => ({
  name: "arrow",
  options: a,
  async fn(l) {
    const {
      x: r,
      y: s,
      placement: u,
      rects: f,
      platform: d,
      elements: h,
      middlewareData: g
    } = l, {
      element: b,
      padding: y = 0
    } = ga(a, l) || {};
    if (b == null)
      return {};
    const p = nE(y), x = {
      x: r,
      y: s
    }, T = ap(u), w = np(T), A = await d.getDimensions(b), C = T === "y", D = C ? "top" : "left", O = C ? "bottom" : "right", M = C ? "clientHeight" : "clientWidth", j = f.reference[w] + f.reference[T] - x[T] - f.floating[w], P = x[T] - f.reference[T], K = await (d.getOffsetParent == null ? void 0 : d.getOffsetParent(b));
    let z = K ? K[M] : 0;
    (!z || !await (d.isElement == null ? void 0 : d.isElement(K))) && (z = h.floating[M] || f.floating[w]);
    const Z = j / 2 - P / 2, le = z / 2 - A[w] / 2 - 1, ee = tl(p[D], le), se = tl(p[O], le), te = z - A[w] - se, ue = z / 2 - A[w] / 2 + Z, me = tE(ee, ue, te), ae = !g.arrow && ur(u) != null && ue !== me && f.reference[w] / 2 - (ue < ee ? ee : se) - A[w] / 2 < 0, B = ae ? ue < ee ? ue - ee : ue - te : 0;
    return {
      [T]: x[T] + B,
      data: {
        [T]: me,
        centerOffset: ue - me - B,
        ...ae && {
          alignmentOffset: B
        }
      },
      reset: ae
    };
  }
}), XM = function(a) {
  return a === void 0 && (a = {}), {
    name: "flip",
    options: a,
    async fn(l) {
      var r, s;
      const {
        placement: u,
        middlewareData: f,
        rects: d,
        initialPlacement: h,
        platform: g,
        elements: b
      } = l, {
        mainAxis: y = !0,
        crossAxis: p = !0,
        fallbackPlacements: x,
        fallbackStrategy: T = "bestFit",
        fallbackAxisSideDirection: w = "none",
        flipAlignment: A = !0,
        ...C
      } = ga(a, l);
      if ((r = f.arrow) != null && r.alignmentOffset)
        return {};
      const D = nl(u), O = Yn(h), M = nl(h) === h, j = await (g.isRTL == null ? void 0 : g.isRTL(b.floating)), P = x || (M || !A ? [zu(h)] : UM(h)), K = w !== "none";
      !x && K && P.push(...VM(h, A, w, j));
      const z = [h, ...P], Z = await g.detectOverflow(l, C), le = [];
      let ee = ((s = f.flip) == null ? void 0 : s.overflows) || [];
      if (y && le.push(Z[D]), p) {
        const me = zM(u, d, j);
        le.push(Z[me[0]], Z[me[1]]);
      }
      if (ee = [...ee, {
        placement: u,
        overflows: le
      }], !le.every((me) => me <= 0)) {
        var se, te;
        const me = (((se = f.flip) == null ? void 0 : se.index) || 0) + 1, ae = z[me];
        if (ae && (!(p === "alignment" ? O !== Yn(ae) : !1) || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        ee.every((G) => Yn(G.placement) === O ? G.overflows[0] > 0 : !0)))
          return {
            data: {
              index: me,
              overflows: ee
            },
            reset: {
              placement: ae
            }
          };
        let B = (te = ee.filter((q) => q.overflows[0] <= 0).sort((q, G) => q.overflows[1] - G.overflows[1])[0]) == null ? void 0 : te.placement;
        if (!B)
          switch (T) {
            case "bestFit": {
              var ue;
              const q = (ue = ee.filter((G) => {
                if (K) {
                  const $ = Yn(G.placement);
                  return $ === O || // Create a bias to the `y` side axis due to horizontal
                  // reading directions favoring greater width.
                  $ === "y";
                }
                return !0;
              }).map((G) => [G.placement, G.overflows.filter(($) => $ > 0).reduce(($, F) => $ + F, 0)]).sort((G, $) => G[1] - $[1])[0]) == null ? void 0 : ue[0];
              q && (B = q);
              break;
            }
            case "initialPlacement":
              B = h;
              break;
          }
        if (u !== B)
          return {
            reset: {
              placement: B
            }
          };
      }
      return {};
    }
  };
};
function ub(a, l) {
  return {
    top: a.top - l.height,
    right: a.right - l.width,
    bottom: a.bottom - l.height,
    left: a.left - l.width
  };
}
function cb(a) {
  return _M.some((l) => a[l] >= 0);
}
const KM = function(a) {
  return a === void 0 && (a = {}), {
    name: "hide",
    options: a,
    async fn(l) {
      const {
        rects: r,
        platform: s
      } = l, {
        strategy: u = "referenceHidden",
        ...f
      } = ga(a, l);
      switch (u) {
        case "referenceHidden": {
          const d = await s.detectOverflow(l, {
            ...f,
            elementContext: "reference"
          }), h = ub(d, r.reference);
          return {
            data: {
              referenceHiddenOffsets: h,
              referenceHidden: cb(h)
            }
          };
        }
        case "escaped": {
          const d = await s.detectOverflow(l, {
            ...f,
            altBoundary: !0
          }), h = ub(d, r.floating);
          return {
            data: {
              escapedOffsets: h,
              escaped: cb(h)
            }
          };
        }
        default:
          return {};
      }
    }
  };
}, aE = /* @__PURE__ */ new Set(["left", "top"]);
async function ZM(a, l) {
  const {
    placement: r,
    platform: s,
    elements: u
  } = a, f = await (s.isRTL == null ? void 0 : s.isRTL(u.floating)), d = nl(r), h = ur(r), g = Yn(r) === "y", b = aE.has(d) ? -1 : 1, y = f && g ? -1 : 1, p = ga(l, a);
  let {
    mainAxis: x,
    crossAxis: T,
    alignmentAxis: w
  } = typeof p == "number" ? {
    mainAxis: p,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: p.mainAxis || 0,
    crossAxis: p.crossAxis || 0,
    alignmentAxis: p.alignmentAxis
  };
  return h && typeof w == "number" && (T = h === "end" ? w * -1 : w), g ? {
    x: T * y,
    y: x * b
  } : {
    x: x * b,
    y: T * y
  };
}
const $M = function(a) {
  return a === void 0 && (a = 0), {
    name: "offset",
    options: a,
    async fn(l) {
      var r, s;
      const {
        x: u,
        y: f,
        placement: d,
        middlewareData: h
      } = l, g = await ZM(l, a);
      return d === ((r = h.offset) == null ? void 0 : r.placement) && (s = h.arrow) != null && s.alignmentOffset ? {} : {
        x: u + g.x,
        y: f + g.y,
        data: {
          ...g,
          placement: d
        }
      };
    }
  };
}, FM = function(a) {
  return a === void 0 && (a = {}), {
    name: "shift",
    options: a,
    async fn(l) {
      const {
        x: r,
        y: s,
        placement: u,
        platform: f
      } = l, {
        mainAxis: d = !0,
        crossAxis: h = !1,
        limiter: g = {
          fn: (O) => {
            let {
              x: M,
              y: j
            } = O;
            return {
              x: M,
              y: j
            };
          }
        },
        ...b
      } = ga(a, l), y = {
        x: r,
        y: s
      }, p = await f.detectOverflow(l, b), x = Yn(u), T = tp(x);
      let w = y[T], A = y[x];
      const C = (O, M) => tE(M + p[O === "y" ? "top" : "left"], M, M - p[O === "y" ? "bottom" : "right"]);
      d && (w = C(T, w)), h && (A = C(x, A));
      const D = g.fn({
        ...l,
        [T]: w,
        [x]: A
      });
      return {
        ...D,
        data: {
          x: D.x - r,
          y: D.y - s,
          enabled: {
            [T]: d,
            [x]: h
          }
        }
      };
    }
  };
}, QM = function(a) {
  return a === void 0 && (a = {}), {
    options: a,
    fn(l) {
      var r, s;
      const {
        x: u,
        y: f,
        placement: d,
        rects: h,
        middlewareData: g
      } = l, {
        offset: b = 0,
        mainAxis: y = !0,
        crossAxis: p = !0
      } = ga(a, l), x = {
        x: u,
        y: f
      }, T = Yn(d), w = tp(T);
      let A = x[w], C = x[T];
      const D = ga(b, l), O = typeof D == "number" ? {
        mainAxis: D,
        crossAxis: 0
      } : {
        mainAxis: (r = D.mainAxis) != null ? r : 0,
        crossAxis: (s = D.crossAxis) != null ? s : 0
      };
      if (y) {
        const P = w === "y" ? "height" : "width", K = h.reference[w] - h.floating[P] + O.mainAxis, z = h.reference[w] + h.reference[P] - O.mainAxis;
        A < K ? A = K : A > z && (A = z);
      }
      if (p) {
        var M, j;
        const P = w === "y" ? "width" : "height", K = aE.has(nl(d)), z = h.reference[T] - h.floating[P] + (K && ((M = g.offset) == null ? void 0 : M[T]) || 0) + (K ? 0 : O.crossAxis), Z = h.reference[T] + h.reference[P] + (K ? 0 : ((j = g.offset) == null ? void 0 : j[T]) || 0) - (K ? O.crossAxis : 0);
        C < z ? C = z : C > Z && (C = Z);
      }
      return {
        [w]: A,
        [T]: C
      };
    }
  };
}, IM = function(a) {
  return a === void 0 && (a = {}), {
    name: "size",
    options: a,
    async fn(l) {
      const {
        placement: r,
        rects: s,
        platform: u,
        elements: f
      } = l, {
        apply: d = () => {
        },
        ...h
      } = ga(a, l), g = await u.detectOverflow(l, h), b = nl(r), y = ur(r), p = Yn(r) === "y", {
        width: x,
        height: T
      } = s.floating;
      let w, A;
      b === "top" || b === "bottom" ? (w = b, A = y === (await (u.isRTL == null ? void 0 : u.isRTL(f.floating)) ? "start" : "end") ? "left" : "right") : (A = b, w = y === "end" ? "top" : "bottom");
      const C = T - g.top - g.bottom, D = x - g.left - g.right, O = tl(T - g[w], C), M = tl(x - g[A], D), j = l.middlewareData.shift, P = !j;
      let K = O, z = M;
      j != null && j.enabled.x && (z = D), j != null && j.enabled.y && (K = C), P && !y && (p ? z = x - 2 * ca(g.left, g.right) : K = T - 2 * ca(g.top, g.bottom)), await d({
        ...l,
        availableWidth: z,
        availableHeight: K
      });
      const Z = await u.getDimensions(f.floating);
      return x !== Z.width || T !== Z.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};
function $u() {
  return typeof window < "u";
}
function cr(a) {
  return lE(a) ? (a.nodeName || "").toLowerCase() : "#document";
}
function qt(a) {
  var l;
  return (a == null || (l = a.ownerDocument) == null ? void 0 : l.defaultView) || window;
}
function ba(a) {
  var l;
  return (l = (lE(a) ? a.ownerDocument : a.document) || window.document) == null ? void 0 : l.documentElement;
}
function lE(a) {
  return $u() ? a instanceof Node || a instanceof qt(a).Node : !1;
}
function kn(a) {
  return $u() ? a instanceof Element || a instanceof qt(a).Element : !1;
}
function rl(a) {
  return $u() ? a instanceof HTMLElement || a instanceof qt(a).HTMLElement : !1;
}
function fb(a) {
  return !$u() || typeof ShadowRoot > "u" ? !1 : a instanceof ShadowRoot || a instanceof qt(a).ShadowRoot;
}
function Fu(a) {
  const {
    overflow: l,
    overflowX: r,
    overflowY: s,
    display: u
  } = Gn(a);
  return /auto|scroll|overlay|hidden|clip/.test(l + s + r) && u !== "inline" && u !== "contents";
}
function JM(a) {
  return /^(table|td|th)$/.test(cr(a));
}
function Qu(a) {
  try {
    if (a.matches(":popover-open"))
      return !0;
  } catch {
  }
  try {
    return a.matches(":modal");
  } catch {
    return !1;
  }
}
const WM = /transform|translate|scale|rotate|perspective|filter/, e_ = /paint|layout|strict|content/, zl = (a) => !!a && a !== "none";
let ch;
function lp(a) {
  const l = kn(a) ? Gn(a) : a;
  return zl(l.transform) || zl(l.translate) || zl(l.scale) || zl(l.rotate) || zl(l.perspective) || !ip() && (zl(l.backdropFilter) || zl(l.filter)) || WM.test(l.willChange || "") || e_.test(l.contain || "");
}
function t_(a) {
  let l = kl(a);
  for (; rl(l) && !Ss(l); ) {
    if (lp(l))
      return l;
    if (Qu(l))
      return null;
    l = kl(l);
  }
  return null;
}
function ip() {
  return ch == null && (ch = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), ch;
}
function Ss(a) {
  return /^(html|body|#document)$/.test(cr(a));
}
function Gn(a) {
  return qt(a).getComputedStyle(a);
}
function Iu(a) {
  return kn(a) ? {
    scrollLeft: a.scrollLeft,
    scrollTop: a.scrollTop
  } : {
    scrollLeft: a.scrollX,
    scrollTop: a.scrollY
  };
}
function kl(a) {
  if (cr(a) === "html")
    return a;
  const l = (
    // Step into the shadow DOM of the parent of a slotted node.
    a.assignedSlot || // DOM Element detected.
    a.parentNode || // ShadowRoot detected.
    fb(a) && a.host || // Fallback.
    ba(a)
  );
  return fb(l) ? l.host : l;
}
function iE(a) {
  const l = kl(a);
  return Ss(l) ? (a.ownerDocument || a).body : rl(l) && Fu(l) ? l : iE(l);
}
function xs(a, l, r) {
  var s;
  l === void 0 && (l = []), r === void 0 && (r = !0);
  const u = iE(a), f = u === ((s = a.ownerDocument) == null ? void 0 : s.body), d = qt(u);
  if (f) {
    const h = Fh(d);
    return l.concat(d, d.visualViewport || [], Fu(u) ? u : [], h && r ? xs(h) : []);
  } else
    return l.concat(u, xs(u, [], r));
}
function Fh(a) {
  return a.parent && Object.getPrototypeOf(a.parent) ? a.frameElement : null;
}
function rE(a) {
  const l = Gn(a);
  let r = parseFloat(l.width) || 0, s = parseFloat(l.height) || 0;
  const u = rl(a), f = u ? a.offsetWidth : r, d = u ? a.offsetHeight : s, h = ju(r) !== f || ju(s) !== d;
  return h && (r = f, s = d), {
    width: r,
    height: s,
    $: h
  };
}
function rp(a) {
  return kn(a) ? a : a.contextElement;
}
function tr(a) {
  const l = rp(a);
  if (!rl(l))
    return fa(1);
  const r = l.getBoundingClientRect(), {
    width: s,
    height: u,
    $: f
  } = rE(l);
  let d = (f ? ju(r.width) : r.width) / s, h = (f ? ju(r.height) : r.height) / u;
  return (!d || !Number.isFinite(d)) && (d = 1), (!h || !Number.isFinite(h)) && (h = 1), {
    x: d,
    y: h
  };
}
const n_ = /* @__PURE__ */ fa(0);
function sE(a) {
  const l = qt(a);
  return !ip() || !l.visualViewport ? n_ : {
    x: l.visualViewport.offsetLeft,
    y: l.visualViewport.offsetTop
  };
}
function a_(a, l, r) {
  return l === void 0 && (l = !1), !!r && l && r === qt(a);
}
function Gl(a, l, r, s) {
  l === void 0 && (l = !1), r === void 0 && (r = !1);
  const u = a.getBoundingClientRect(), f = rp(a);
  let d = fa(1);
  l && (s ? kn(s) && (d = tr(s)) : d = tr(a));
  const h = a_(f, r, s) ? sE(f) : fa(0);
  let g = (u.left + h.x) / d.x, b = (u.top + h.y) / d.y, y = u.width / d.x, p = u.height / d.y;
  if (f && s) {
    const x = qt(f), T = kn(s) ? qt(s) : s;
    let w = x, A = Fh(w);
    for (; A && T !== w; ) {
      const C = tr(A), D = A.getBoundingClientRect(), O = Gn(A), M = D.left + (A.clientLeft + parseFloat(O.paddingLeft)) * C.x, j = D.top + (A.clientTop + parseFloat(O.paddingTop)) * C.y;
      g *= C.x, b *= C.y, y *= C.x, p *= C.y, g += M, b += j, w = qt(A), A = Fh(w);
    }
  }
  return Uu({
    width: y,
    height: p,
    x: g,
    y: b
  });
}
function Ju(a, l) {
  const r = Iu(a).scrollLeft;
  return l ? l.left + r : Gl(ba(a)).left + r;
}
function oE(a, l) {
  const r = a.getBoundingClientRect(), s = r.left + l.scrollLeft - Ju(a, r), u = r.top + l.scrollTop;
  return {
    x: s,
    y: u
  };
}
function l_(a) {
  let {
    elements: l,
    rect: r,
    offsetParent: s,
    strategy: u
  } = a;
  const f = u === "fixed", d = ba(s), h = l ? Qu(l.floating) : !1;
  if (s === d || h && f)
    return r;
  let g = {
    scrollLeft: 0,
    scrollTop: 0
  }, b = fa(1);
  const y = fa(0), p = rl(s);
  if ((p || !f) && ((cr(s) !== "body" || Fu(d)) && (g = Iu(s)), p)) {
    const T = Gl(s);
    b = tr(s), y.x = T.x + s.clientLeft, y.y = T.y + s.clientTop;
  }
  const x = d && !p && !f ? oE(d, g) : fa(0);
  return {
    width: r.width * b.x,
    height: r.height * b.y,
    x: r.x * b.x - g.scrollLeft * b.x + y.x + x.x,
    y: r.y * b.y - g.scrollTop * b.y + y.y + x.y
  };
}
function i_(a) {
  return a.getClientRects ? Array.from(a.getClientRects()) : [];
}
function r_(a) {
  const l = Iu(a), r = a.ownerDocument.body, s = ca(a.scrollWidth, a.clientWidth, r.scrollWidth, r.clientWidth), u = ca(a.scrollHeight, a.clientHeight, r.scrollHeight, r.clientHeight);
  let f = -l.scrollLeft + Ju(a);
  const d = -l.scrollTop;
  return Gn(r).direction === "rtl" && (f += ca(a.clientWidth, r.clientWidth) - s), {
    width: s,
    height: u,
    x: f,
    y: d
  };
}
const s_ = 25;
function o_(a, l, r) {
  r === void 0 && (r = "viewport");
  const s = r === "layoutViewport", u = qt(a), f = ba(a), d = u.visualViewport;
  let h = f.clientWidth, g = f.clientHeight, b = 0, y = 0;
  if (d) {
    const x = !ip() || l === "fixed";
    s ? x || (b = -d.offsetLeft, y = -d.offsetTop) : (h = d.width, g = d.height, x && (b = d.offsetLeft, y = d.offsetTop));
  }
  if (Ju(f) <= 0) {
    const x = f.ownerDocument, T = x.body, w = getComputedStyle(T), A = x.compatMode === "CSS1Compat" && parseFloat(w.marginLeft) + parseFloat(w.marginRight) || 0, C = Math.abs(f.clientWidth - T.clientWidth - A), D = getComputedStyle(f).scrollbarGutter === "stable both-edges" ? C / 2 : C;
    D <= s_ && (h -= D);
  }
  return {
    width: h,
    height: g,
    x: b,
    y
  };
}
function u_(a, l) {
  const r = Gl(a, !0, l === "fixed"), s = r.top + a.clientTop, u = r.left + a.clientLeft, f = tr(a), d = a.clientWidth * f.x, h = a.clientHeight * f.y, g = u * f.x, b = s * f.y;
  return {
    width: d,
    height: h,
    x: g,
    y: b
  };
}
function db(a, l, r) {
  let s;
  if (l === "viewport" || l === "layoutViewport")
    s = o_(a, r, l);
  else if (l === "document")
    s = r_(ba(a));
  else if (kn(l))
    s = u_(l, r);
  else {
    const u = sE(a);
    s = {
      x: l.x - u.x,
      y: l.y - u.y,
      width: l.width,
      height: l.height
    };
  }
  return Uu(s);
}
function c_(a, l) {
  const r = l.get(a);
  if (r)
    return r;
  let s = xs(a, [], !1).filter((h) => kn(h) && cr(h) !== "body"), u = null;
  const f = Gn(a).position === "fixed";
  let d = f ? kl(a) : a;
  for (; kn(d) && !Ss(d); ) {
    const h = Gn(d), g = lp(d), b = u ? u.position : f ? "fixed" : "";
    !g && (b === "fixed" || b === "absolute" && h.position === "static") ? s = s.filter((p) => p !== d) : u = h, d = kl(d);
  }
  return l.set(a, s), s;
}
function f_(a) {
  let {
    element: l,
    boundary: r,
    rootBoundary: s,
    strategy: u
  } = a;
  const d = [...r === "clippingAncestors" ? Qu(l) ? [] : c_(l, this._c) : [].concat(r), s], h = db(l, d[0], u);
  let g = h.top, b = h.right, y = h.bottom, p = h.left;
  for (let x = 1; x < d.length; x++) {
    const T = db(l, d[x], u);
    g = ca(T.top, g), b = tl(T.right, b), y = tl(T.bottom, y), p = ca(T.left, p);
  }
  return {
    width: b - p,
    height: y - g,
    x: p,
    y: g
  };
}
function d_(a) {
  const {
    width: l,
    height: r
  } = rE(a);
  return {
    width: l,
    height: r
  };
}
function h_(a, l, r) {
  const s = rl(l), u = ba(l), f = r === "fixed", d = Gl(a, !0, f, l);
  let h = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const g = fa(0);
  if ((s || !f) && ((cr(l) !== "body" || Fu(u)) && (h = Iu(l)), s)) {
    const x = Gl(l, !0, f, l);
    g.x = x.x + l.clientLeft, g.y = x.y + l.clientTop;
  }
  !s && u && (g.x = Ju(u));
  const b = u && !s && !f ? oE(u, h) : fa(0), y = d.left + h.scrollLeft - g.x - b.x, p = d.top + h.scrollTop - g.y - b.y;
  return {
    x: y,
    y: p,
    width: d.width,
    height: d.height
  };
}
function fh(a) {
  return Gn(a).position === "static";
}
function hb(a, l) {
  if (!rl(a) || Gn(a).position === "fixed")
    return null;
  if (l)
    return l(a);
  let r = a.offsetParent;
  return ba(a) === r && (r = r.ownerDocument.body), r;
}
function uE(a, l) {
  const r = qt(a);
  if (Qu(a))
    return r;
  if (!rl(a)) {
    let u = kl(a);
    for (; u && !Ss(u); ) {
      if (kn(u) && !fh(u))
        return u;
      u = kl(u);
    }
    return r;
  }
  let s = hb(a, l);
  for (; s && JM(s) && fh(s); )
    s = hb(s, l);
  return s && Ss(s) && fh(s) && !lp(s) ? r : s || t_(a) || r;
}
const m_ = async function(a) {
  const l = this.getOffsetParent || uE, r = this.getDimensions, s = await r(a.floating);
  return {
    reference: h_(a.reference, await l(a.floating), a.strategy),
    floating: {
      x: 0,
      y: 0,
      width: s.width,
      height: s.height
    }
  };
};
function p_(a) {
  return Gn(a).direction === "rtl";
}
const g_ = {
  convertOffsetParentRelativeRectToViewportRelativeRect: l_,
  getDocumentElement: ba,
  getClippingRect: f_,
  getOffsetParent: uE,
  getElementRects: m_,
  getClientRects: i_,
  getDimensions: d_,
  getScale: tr,
  isElement: kn,
  isRTL: p_
};
function cE(a, l) {
  return a.x === l.x && a.y === l.y && a.width === l.width && a.height === l.height;
}
function v_(a, l, r) {
  let s = null, u;
  const f = ba(a);
  function d() {
    var y;
    clearTimeout(u), (y = s) == null || y.disconnect(), s = null;
  }
  function h(y, p) {
    y === void 0 && (y = !1), p === void 0 && (p = 1), d();
    const x = a.getBoundingClientRect(), {
      left: T,
      top: w,
      width: A,
      height: C
    } = x;
    if (y || l(), !A || !C)
      return;
    const D = pu(w), O = pu(f.clientWidth - (T + A)), M = pu(f.clientHeight - (w + C)), j = pu(T), K = {
      rootMargin: -D + "px " + -O + "px " + -M + "px " + -j + "px",
      threshold: ca(0, tl(1, p)) || 1
    };
    let z = !0;
    function Z(le) {
      const ee = le[0].intersectionRatio;
      if (!cE(x, a.getBoundingClientRect()))
        return h();
      if (ee !== p) {
        if (!z)
          return h();
        ee ? h(!1, ee) : u = setTimeout(() => {
          h(!1, 1e-7);
        }, 1e3);
      }
      z = !1;
    }
    try {
      s = new IntersectionObserver(Z, {
        ...K,
        // Handle <iframe>s
        root: f.ownerDocument
      });
    } catch {
      s = new IntersectionObserver(Z, K);
    }
    s.observe(a);
  }
  const g = qt(a), b = () => h(r);
  return g.addEventListener("resize", b), h(!0), () => {
    g.removeEventListener("resize", b), d();
  };
}
function y_(a, l, r, s) {
  s === void 0 && (s = {});
  const {
    ancestorScroll: u = !0,
    ancestorResize: f = !0,
    elementResize: d = typeof ResizeObserver == "function",
    layoutShift: h = typeof IntersectionObserver == "function",
    animationFrame: g = !1
  } = s, b = rp(a), y = u || f ? [...b ? xs(b) : [], ...l ? xs(l) : []] : [];
  y.forEach((D) => {
    u && D.addEventListener("scroll", r), f && D.addEventListener("resize", r);
  });
  const p = b && h ? v_(b, r, f) : null;
  let x = -1, T = null;
  d && (T = new ResizeObserver((D) => {
    let [O] = D;
    O && O.target === b && T && l && (T.unobserve(l), cancelAnimationFrame(x), x = requestAnimationFrame(() => {
      var M;
      (M = T) == null || M.observe(l);
    })), r();
  }), b && !g && T.observe(b), l && T.observe(l));
  let w, A = g ? Gl(a) : null;
  g && C();
  function C() {
    const D = Gl(a);
    A && !cE(A, D) && r(), A = D, w = requestAnimationFrame(C);
  }
  return r(), () => {
    var D;
    y.forEach((O) => {
      u && O.removeEventListener("scroll", r), f && O.removeEventListener("resize", r);
    }), p?.(), (D = T) == null || D.disconnect(), T = null, g && cancelAnimationFrame(w);
  };
}
const b_ = $M, S_ = FM, x_ = XM, E_ = IM, T_ = KM, mb = GM, C_ = QM, A_ = (a, l, r) => {
  const s = /* @__PURE__ */ new Map(), u = r ?? {}, f = {
    ...g_,
    ...u.platform,
    _c: s
  };
  return kM(a, l, {
    ...u,
    platform: f
  });
};
var w_ = typeof document < "u", R_ = function() {
}, Tu = w_ ? v.useLayoutEffect : R_;
function Bu(a, l) {
  if (a === l)
    return !0;
  if (typeof a != typeof l)
    return !1;
  if (typeof a == "function" && a.toString() === l.toString())
    return !0;
  let r, s, u;
  if (a && l && typeof a == "object") {
    if (Array.isArray(a)) {
      if (r = a.length, r !== l.length) return !1;
      for (s = r; s-- !== 0; )
        if (!Bu(a[s], l[s]))
          return !1;
      return !0;
    }
    if (u = Object.keys(a), r = u.length, r !== Object.keys(l).length)
      return !1;
    for (s = r; s-- !== 0; )
      if (!{}.hasOwnProperty.call(l, u[s]))
        return !1;
    for (s = r; s-- !== 0; ) {
      const f = u[s];
      if (!(f === "_owner" && a.$$typeof) && !Bu(a[f], l[f]))
        return !1;
    }
    return !0;
  }
  return a !== a && l !== l;
}
function fE(a) {
  return typeof window > "u" ? 1 : (a.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function pb(a, l) {
  const r = fE(a);
  return Math.round(l * r) / r;
}
function dh(a) {
  const l = v.useRef(a);
  return Tu(() => {
    l.current = a;
  }), l;
}
function N_(a) {
  a === void 0 && (a = {});
  const {
    placement: l = "bottom",
    strategy: r = "absolute",
    middleware: s = [],
    platform: u,
    elements: {
      reference: f,
      floating: d
    } = {},
    transform: h = !0,
    whileElementsMounted: g,
    open: b
  } = a, [y, p] = v.useState({
    x: 0,
    y: 0,
    strategy: r,
    placement: l,
    middlewareData: {},
    isPositioned: !1
  }), [x, T] = v.useState(s);
  Bu(x, s) || T(s);
  const [w, A] = v.useState(null), [C, D] = v.useState(null), O = v.useCallback((G) => {
    G !== K.current && (K.current = G, A(G));
  }, []), M = v.useCallback((G) => {
    G !== z.current && (z.current = G, D(G));
  }, []), j = f || w, P = d || C, K = v.useRef(null), z = v.useRef(null), Z = v.useRef(y), le = g != null, ee = dh(g), se = dh(u), te = dh(b), ue = v.useCallback(() => {
    if (!K.current || !z.current)
      return;
    const G = {
      placement: l,
      strategy: r,
      middleware: x
    };
    se.current && (G.platform = se.current), A_(K.current, z.current, G).then(($) => {
      const F = {
        ...$,
        // The floating element's position may be recomputed while it's closed
        // but still mounted (such as when transitioning out). To ensure
        // `isPositioned` will be `false` initially on the next open, avoid
        // setting it to `true` when `open === false` (must be specified).
        isPositioned: te.current !== !1
      };
      me.current && !Bu(Z.current, F) && (Z.current = F, Vu.flushSync(() => {
        p(F);
      }));
    });
  }, [x, l, r, se, te]);
  Tu(() => {
    b === !1 && Z.current.isPositioned && (Z.current.isPositioned = !1, p((G) => ({
      ...G,
      isPositioned: !1
    })));
  }, [b]);
  const me = v.useRef(!1);
  Tu(() => (me.current = !0, () => {
    me.current = !1;
  }), []), Tu(() => {
    if (j && (K.current = j), P && (z.current = P), j && P) {
      if (ee.current)
        return ee.current(j, P, ue);
      ue();
    }
  }, [j, P, ue, ee, le]);
  const ae = v.useMemo(() => ({
    reference: K,
    floating: z,
    setReference: O,
    setFloating: M
  }), [O, M]), B = v.useMemo(() => ({
    reference: j,
    floating: P
  }), [j, P]), q = v.useMemo(() => {
    const G = {
      position: r,
      left: 0,
      top: 0
    };
    if (!B.floating)
      return G;
    const $ = pb(B.floating, y.x), F = pb(B.floating, y.y);
    return h ? {
      ...G,
      transform: "translate(" + $ + "px, " + F + "px)",
      ...fE(B.floating) >= 1.5 && {
        willChange: "transform"
      }
    } : {
      position: r,
      left: $,
      top: F
    };
  }, [r, h, B.floating, y.x, y.y]);
  return v.useMemo(() => ({
    ...y,
    update: ue,
    refs: ae,
    elements: B,
    floatingStyles: q
  }), [y, ue, ae, B, q]);
}
const O_ = (a) => {
  function l(r) {
    return {}.hasOwnProperty.call(r, "current");
  }
  return {
    name: "arrow",
    options: a,
    fn(r) {
      const {
        element: s,
        padding: u
      } = typeof a == "function" ? a(r) : a;
      return s && l(s) ? s.current != null ? mb({
        element: s.current,
        padding: u
      }).fn(r) : {} : s ? mb({
        element: s,
        padding: u
      }).fn(r) : {};
    }
  };
}, D_ = (a, l) => {
  const r = b_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
}, M_ = (a, l) => {
  const r = S_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
}, __ = (a, l) => ({
  fn: C_(a).fn,
  options: [a, l]
}), j_ = (a, l) => {
  const r = x_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
}, z_ = (a, l) => {
  const r = E_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
}, U_ = (a, l) => {
  const r = T_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
}, B_ = (a, l) => {
  const r = O_(a);
  return {
    name: r.name,
    fn: r.fn,
    options: [a, l]
  };
};
var L_ = Object.defineProperty, Ja = (a, l) => L_(a, "name", { value: l, configurable: !0 }), gb = {
  Partial: "partial"
}, vb = {
  Optimized: "optimized",
  Always: "always"
}, dE = "Popper", [hE, Wu] = /* @__PURE__ */ yn(dE), [H_, mE] = hE(dE), V_ = /* @__PURE__ */ Ja((a) => {
  const { __scopePopper: l, children: r } = a, [s, u] = v.useState(null), [f, d] = v.useState(void 0);
  return /* @__PURE__ */ S.jsx(
    H_,
    {
      scope: l,
      anchor: s,
      onAnchorChange: u,
      placementState: f,
      setPlacementState: d,
      children: r
    }
  );
}, "Popper"), q_ = "PopperAnchor", pE = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ja(function(l, r) {
    const { __scopePopper: s, virtualRef: u, ...f } = l, d = mE(q_, s), h = v.useRef(null), g = d.onAnchorChange, b = v.useCallback(
      (A) => {
        h.current = A, A && g(A);
      },
      [g]
    ), y = ke(r, b), p = v.useRef(null);
    v.useEffect(() => {
      if (!u)
        return;
      const A = p.current;
      p.current = u.current, A !== p.current && g(p.current);
    });
    const x = d.placementState && ec(d.placementState), T = x?.[0], w = x?.[1];
    return u ? null : /* @__PURE__ */ S.jsx(
      Ke.div,
      {
        "data-radix-popper-side": T,
        "data-radix-popper-align": w,
        ...f,
        ref: y
      }
    );
  }, "PopperAnchor")
), gE = "PopperContent", [Y_, mz] = hE(gE), P_ = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ Ja(function(l, r) {
    const {
      __scopePopper: s,
      side: u = "bottom",
      sideOffset: f = 0,
      align: d = "center",
      alignOffset: h = 0,
      arrowPadding: g = 0,
      avoidCollisions: b = !0,
      collisionBoundary: y = [],
      collisionPadding: p = 0,
      sticky: x = gb.Partial,
      hideWhenDetached: T = !1,
      updatePositionStrategy: w = vb.Optimized,
      onPlaced: A,
      ...C
    } = l, D = mE(gE, s), [O, M] = v.useState(null), j = ke(r, M), [P, K] = v.useState(null), z = Zu(P), Z = z?.width ?? 0, le = z?.height ?? 0, ee = u + (d !== "center" ? "-" + d : ""), se = typeof p == "number" ? p : { top: 0, right: 0, bottom: 0, left: 0, ...p }, te = Array.isArray(y) ? y : [y], ue = te.length > 0, me = {
      padding: se,
      boundary: te.filter(vE),
      // with `strategy: 'fixed'`, this is the only way to get it to respect boundaries
      altBoundary: ue
    }, { refs: ae, floatingStyles: B, placement: q, isPositioned: G, middlewareData: $ } = N_({
      // default to `fixed` strategy so users don't have to pick and we also avoid focus scroll issues
      strategy: "fixed",
      placement: ee,
      whileElementsMounted: /* @__PURE__ */ Ja((...he) => y_(...he, {
        animationFrame: w === vb.Always
      }), "whileElementsMounted"),
      elements: {
        reference: D.anchor
      },
      middleware: [
        D_({ mainAxis: f + le, alignmentAxis: h }),
        b && M_({
          mainAxis: !0,
          crossAxis: !1,
          // Spread rather than passing `limiter: undefined`, which
          // `exactOptionalPropertyTypes` rejects for Floating UI's optional option.
          ...x === gb.Partial ? { limiter: __() } : {},
          ...me
        }),
        b && j_({ ...me }),
        z_({
          ...me,
          apply: /* @__PURE__ */ Ja(({ elements: he, rects: be, availableWidth: re, availableHeight: pe }) => {
            const { width: Ge, height: Pt } = be.reference, _t = he.floating.style;
            _t.setProperty("--radix-popper-available-width", `${re}px`), _t.setProperty("--radix-popper-available-height", `${pe}px`), _t.setProperty("--radix-popper-anchor-width", `${Ge}px`), _t.setProperty("--radix-popper-anchor-height", `${Pt}px`);
          }, "apply")
        }),
        P && B_({ element: P, padding: g }),
        k_({ arrowWidth: Z, arrowHeight: le }),
        T && // `hide` detects whether the anchor (reference) is clipped, so when
        // no explicit `collisionBoundary` is set we omit `boundary` entirely
        // and fall back to Floating UI's default clipping ancestors (e.g. a
        // scrollable menu). This lets an occluded submenu hide once its anchor
        // scrolls out of view (#3237). The collision/size middlewares
        // deliberately keep the viewport-based default to avoid clamping
        // content rendered inside transformed or overflow-clipping portal
        // containers. The key is omitted rather than set to `undefined`
        // because `exactOptionalPropertyTypes` rejects the explicit value.
        U_(
          ue ? { strategy: "referenceHidden", ...me } : {
            strategy: "referenceHidden",
            padding: me.padding,
            altBoundary: me.altBoundary
          }
        )
      ]
    }), F = D.setPlacementState;
    Mt(() => (F(q), () => {
      F(void 0);
    }), [q, F]);
    const [ne, ve] = ec(q), ye = el(A);
    Mt(() => {
      G && ye?.();
    }, [G, ye]);
    const R = $.arrow?.x, X = $.arrow?.y, W = $.arrow?.centerOffset !== 0, [J, de] = v.useState();
    return Mt(() => {
      O && de(window.getComputedStyle(O).zIndex);
    }, [O]), /* @__PURE__ */ S.jsx(
      "div",
      {
        ref: ae.setFloating,
        "data-radix-popper-content-wrapper": "",
        style: {
          ...B,
          transform: G ? B.transform : "translate(0, -200%)",
          // keep off the page when measuring
          minWidth: "max-content",
          zIndex: J,
          "--radix-popper-transform-origin": [
            $.transformOrigin?.x,
            $.transformOrigin?.y
          ].join(" "),
          // hide the content if using the hide middleware and should be hidden
          // set visibility to hidden and disable pointer events so the UI behaves
          // as if the PopperContent isn't there at all
          ...$.hide?.referenceHidden && {
            visibility: "hidden",
            pointerEvents: "none"
          }
        },
        dir: l.dir,
        children: /* @__PURE__ */ S.jsx(
          Y_,
          {
            scope: s,
            placedSide: ne,
            placedAlign: ve,
            onArrowChange: K,
            arrowX: R,
            arrowY: X,
            shouldHideArrow: W,
            children: /* @__PURE__ */ S.jsx(
              Ke.div,
              {
                "data-side": ne,
                "data-align": ve,
                ...C,
                ref: j,
                style: {
                  ...C.style,
                  // if the PopperContent hasn't been placed yet (not all
                  // measurements done) we prevent animations so that users'
                  // animations don't kick in too early from the wrong sides.
                  animation: G ? C.style?.animation : "none"
                }
              }
            )
          }
        )
      }
    );
  }, "PopperContent")
);
function vE(a) {
  return a !== null;
}
Ja(vE, "isNotNull");
var k_ = /* @__PURE__ */ Ja((a) => ({
  name: "transformOrigin",
  options: a,
  fn(l) {
    const { placement: r, rects: s, middlewareData: u } = l, d = u.arrow?.centerOffset !== 0, h = d ? 0 : a.arrowWidth, g = d ? 0 : a.arrowHeight, [b, y] = ec(r), p = { start: "0%", center: "50%", end: "100%" }[y], x = (u.arrow?.x ?? 0) + h / 2, T = (u.arrow?.y ?? 0) + g / 2;
    let w = "", A = "";
    return b === "bottom" ? (w = d ? p : `${x}px`, A = `${-g}px`) : b === "top" ? (w = d ? p : `${x}px`, A = `${s.floating.height + g}px`) : b === "right" ? (w = `${-g}px`, A = d ? p : `${T}px`) : b === "left" && (w = `${s.floating.width + g}px`, A = d ? p : `${T}px`), { data: { x: w, y: A } };
  }
}), "transformOrigin");
function ec(a) {
  const [l, r = "center"] = a.split("-");
  return [l, r];
}
Ja(ec, "getSideAndAlignFromPlacement");
var G_ = Object.defineProperty, sp = (a, l) => G_(a, "name", { value: l, configurable: !0 }), hh = !1;
function yE() {
  const [a, l] = v.useState(hh);
  return v.useEffect(() => {
    hh || (hh = !0, l(!0));
  }, []), a;
}
sp(yE, "useIsHydrated");
var bE = Kl[" useSyncExternalStore ".trim().toString()];
function SE() {
  return () => {
  };
}
sp(SE, "subscribe");
function xE() {
  return bE(
    SE,
    () => !0,
    () => !1
  );
}
sp(xE, "useIsHydratedModern");
var X_ = typeof bE == "function" ? xE : yE, K_ = Object.defineProperty, Fl = (a, l) => K_(a, "name", { value: l, configurable: !0 }), mh = "rovingFocusGroup.onEntryFocus", Z_ = { bubbles: !1, cancelable: !0 }, tc = "RovingFocusGroup", [Qh, EE, $_] = /* @__PURE__ */ Xm(tc), [F_, TE] = /* @__PURE__ */ yn(
  tc,
  [$_]
), yb = {
  Vertical: "vertical",
  Horizontal: "horizontal"
}, Q_ = {
  RTL: "rtl"
}, [I_, J_] = F_(tc), W_ = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fl(function(l, r) {
    return /* @__PURE__ */ S.jsx(Qh.Provider, { scope: l.__scopeRovingFocusGroup, children: /* @__PURE__ */ S.jsx(Qh.Slot, { scope: l.__scopeRovingFocusGroup, children: /* @__PURE__ */ S.jsx(e3, { ...l, ref: r }) }) });
  }, "RovingFocusGroup")
), e3 = /* @__PURE__ */ v.forwardRef(/* @__PURE__ */ Fl(function(l, r) {
  const {
    __scopeRovingFocusGroup: s,
    orientation: u,
    loop: f = !1,
    dir: d,
    currentTabStopId: h,
    defaultCurrentTabStopId: g,
    onCurrentTabStopIdChange: b,
    onEntryFocus: y,
    preventScrollOnEntryFocus: p = !1,
    ...x
  } = l, T = v.useRef(null), w = ke(r, T), A = ku(d), [C, D] = $l({
    prop: h,
    defaultProp: g ?? null,
    onChange: b,
    caller: tc
  }), [O, M] = v.useState(!1), j = el(y), P = EE(s), K = v.useRef(!1), [z, Z] = v.useState(0);
  return v.useEffect(() => {
    const le = T.current;
    if (le)
      return le.addEventListener(mh, j), () => le.removeEventListener(mh, j);
  }, [j]), /* @__PURE__ */ S.jsx(
    I_,
    {
      scope: s,
      orientation: u,
      dir: A,
      loop: f,
      currentTabStopId: C,
      onItemFocus: v.useCallback(
        (le) => D(le),
        [D]
      ),
      onItemShiftTab: v.useCallback(() => M(!0), []),
      onFocusableItemAdd: v.useCallback(
        () => Z((le) => le + 1),
        []
      ),
      onFocusableItemRemove: v.useCallback(
        () => Z((le) => le - 1),
        []
      ),
      children: /* @__PURE__ */ S.jsx(
        Ke.div,
        {
          tabIndex: O || z === 0 ? -1 : 0,
          "data-orientation": u,
          ...x,
          ref: w,
          style: { outline: "none", ...l.style },
          onMouseDown: je(l.onMouseDown, () => {
            K.current = !0;
          }),
          onFocus: je(l.onFocus, (le) => {
            const ee = !K.current;
            if (le.target === le.currentTarget && ee && !O) {
              const se = new CustomEvent(mh, Z_);
              if (le.currentTarget.dispatchEvent(se), !se.defaultPrevented) {
                const te = P().filter((q) => q.focusable), ue = te.find((q) => q.active), me = te.find((q) => q.id === C), B = [ue, me, ...te].filter(
                  Boolean
                ).map((q) => q.ref.current);
                op(B, p);
              }
            }
            K.current = !1;
          }),
          onBlur: je(l.onBlur, () => M(!1))
        }
      )
    }
  );
}, "RovingFocusGroupImpl")), t3 = "RovingFocusGroupItem", n3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fl(function(l, r) {
    const {
      __scopeRovingFocusGroup: s,
      focusable: u = !0,
      active: f = !1,
      tabStopId: d,
      children: h,
      ...g
    } = l, b = ua(), y = d || b, p = J_(t3, s), x = p.currentTabStopId === y, T = EE(s), { onFocusableItemAdd: w, onFocusableItemRemove: A, currentTabStopId: C } = p, D = X_();
    return Mt(() => {
      if (!(!D || !u))
        return w(), () => A();
    }, [D, u, w, A]), v.useEffect(() => {
      if (!(D || !u))
        return w(), () => A();
    }, [D, u, w, A]), /* @__PURE__ */ S.jsx(
      Qh.ItemSlot,
      {
        scope: s,
        id: y,
        focusable: u,
        active: f,
        children: /* @__PURE__ */ S.jsx(
          Ke.span,
          {
            tabIndex: x ? 0 : -1,
            "data-orientation": p.orientation,
            ...g,
            ref: r,
            onMouseDown: je(l.onMouseDown, (O) => {
              u ? p.onItemFocus(y) : O.preventDefault();
            }),
            onFocus: je(l.onFocus, () => p.onItemFocus(y)),
            onKeyDown: je(l.onKeyDown, (O) => {
              if (O.key === "Tab" && O.shiftKey) {
                p.onItemShiftTab();
                return;
              }
              if (O.target !== O.currentTarget) return;
              const M = AE(O, p.orientation, p.dir);
              if (M !== void 0) {
                if (O.metaKey || O.ctrlKey || O.altKey || O.shiftKey) return;
                O.preventDefault();
                let P = T().filter((K) => K.focusable).map((K) => K.ref.current);
                if (M === "last") P.reverse();
                else if (M === "prev" || M === "next") {
                  M === "prev" && P.reverse();
                  const K = P.indexOf(O.currentTarget);
                  P = p.loop ? wE(P, K + 1) : P.slice(K + 1);
                }
                setTimeout(() => op(P));
              }
            }),
            children: typeof h == "function" ? h({ isCurrentTabStop: x, hasTabStop: C != null }) : h
          }
        )
      }
    );
  }, "RovingFocusGroupItem")
), a3 = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function CE(a, l) {
  return l !== Q_.RTL ? a : a === "ArrowLeft" ? "ArrowRight" : a === "ArrowRight" ? "ArrowLeft" : a;
}
Fl(CE, "getDirectionAwareKey");
function AE(a, l, r) {
  const s = CE(a.key, r);
  if (!(l === yb.Vertical && ["ArrowLeft", "ArrowRight"].includes(s)) && !(l === yb.Horizontal && ["ArrowUp", "ArrowDown"].includes(s)))
    return a3[s];
}
Fl(AE, "getFocusIntent");
function op(a, l = !1) {
  const r = document.activeElement;
  for (const s of a)
    if (s === r || (s.focus({ preventScroll: l }), document.activeElement !== r)) return;
}
Fl(op, "focusFirst");
function wE(a, l) {
  return a.map((r, s) => a[(l + s) % a.length]);
}
Fl(wE, "wrapArray");
var l3 = Object.defineProperty, i3 = (a, l) => l3(a, "name", { value: l, configurable: !0 });
function Lu(a, [l, r]) {
  return Math.min(r, Math.max(l, a));
}
i3(Lu, "clamp");
var r3 = Object.defineProperty, wn = (a, l) => r3(a, "name", { value: l, configurable: !0 }), up = "Popover", [RE, pz] = /* @__PURE__ */ yn(up, [
  Wu
]), nc = Wu(), [s3, sl] = RE(up), o3 = /* @__PURE__ */ wn((a) => {
  const {
    __scopePopover: l,
    children: r,
    open: s,
    defaultOpen: u,
    onOpenChange: f,
    modal: d = !1
  } = a, h = nc(l), g = v.useRef(null), [b, y] = v.useState(!1), [p, x] = v.useState(0), [T, w] = v.useState(0), [A, C] = $l({
    prop: s,
    defaultProp: u ?? !1,
    onChange: f,
    caller: up
  });
  return /* @__PURE__ */ S.jsx(V_, { ...h, children: /* @__PURE__ */ S.jsx(
    s3,
    {
      scope: l,
      contentId: ua(),
      titleId: ua(),
      descriptionId: ua(),
      titlePresent: p > 0,
      descriptionPresent: T > 0,
      setTitleCount: x,
      setDescriptionCount: w,
      triggerRef: g,
      open: A,
      onOpenChange: C,
      onOpenToggle: v.useCallback(() => C((D) => !D), [C]),
      hasCustomAnchor: b,
      onCustomAnchorAdd: v.useCallback(() => y(!0), []),
      onCustomAnchorRemove: v.useCallback(() => y(!1), []),
      modal: d,
      children: r
    }
  ) });
}, "Popover"), u3 = "PopoverAnchor", c3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ wn(function(l, r) {
    const { __scopePopover: s, ...u } = l, f = sl(u3, s), d = nc(s), { onCustomAnchorAdd: h, onCustomAnchorRemove: g } = f;
    return v.useEffect(() => (h(), () => g()), [h, g]), /* @__PURE__ */ S.jsx(pE, { ...d, ...u, ref: r });
  }, "PopoverAnchor")
), f3 = "PopoverTrigger", d3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ wn(function(l, r) {
    const { __scopePopover: s, ...u } = l, f = sl(f3, s), d = nc(s), h = ke(r, f.triggerRef), g = /* @__PURE__ */ S.jsx(
      Ke.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": cp(f.open),
        ...u,
        ref: h,
        onClick: je(l.onClick, f.onOpenToggle)
      }
    );
    return f.hasCustomAnchor ? g : /* @__PURE__ */ S.jsx(pE, { asChild: !0, ...d, children: g });
  }, "PopoverTrigger")
), NE = "PopoverPortal", [h3, m3] = RE(NE, {
  forceMount: void 0
}), p3 = /* @__PURE__ */ wn((a) => {
  const { __scopePopover: l, forceMount: r, children: s, container: u } = a, f = sl(NE, l);
  return /* @__PURE__ */ S.jsx(h3, { scope: l, forceMount: r, children: /* @__PURE__ */ S.jsx(or, { present: r || f.open, children: /* @__PURE__ */ S.jsx(_x, { asChild: !0, container: u, children: s }) }) });
}, "PopoverPortal"), Es = "PopoverContent", g3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wn(function(l, r) {
    const s = m3(Es, l.__scopePopover), { forceMount: u = s.forceMount, ...f } = l, d = sl(Es, l.__scopePopover);
    return /* @__PURE__ */ S.jsx(or, { present: u || d.open, children: d.modal ? /* @__PURE__ */ S.jsx(y3, { ...f, ref: r }) : /* @__PURE__ */ S.jsx(b3, { ...f, ref: r }) });
  }, "PopoverContent")
), v3 = /* @__PURE__ */ ma("PopoverContent.RemoveScroll"), y3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wn(function(l, r) {
    const s = sl(Es, l.__scopePopover), u = v.useRef(null), f = ke(r, u), d = v.useRef(!1), { nodes: h, registry: g } = Fm();
    return v.useEffect(() => {
      const b = u.current;
      if (b) return Yx(b);
    }, []), /* @__PURE__ */ S.jsx(
      Jm,
      {
        as: v3,
        allowPinchZoom: !0,
        shards: v.useMemo(
          () => [u, ...h.map((b) => ({ current: b }))],
          [u, h]
        ),
        children: /* @__PURE__ */ S.jsx(
          OE,
          {
            ...l,
            ref: f,
            branchNodes: h,
            branchRegistry: g,
            trapFocus: s.open,
            disableOutsidePointerEvents: !0,
            onCloseAutoFocus: je(l.onCloseAutoFocus, (b) => {
              b.preventDefault(), d.current || s.triggerRef.current?.focus();
            }),
            onPointerDownOutside: je(
              l.onPointerDownOutside,
              (b) => {
                const y = b.detail.originalEvent, p = y.button === 0 && y.ctrlKey === !0, x = y.button === 2 || p;
                d.current = x;
              },
              { checkForDefaultPrevented: !1 }
            ),
            onFocusOutside: je(
              l.onFocusOutside,
              (b) => b.preventDefault(),
              { checkForDefaultPrevented: !1 }
            )
          }
        )
      }
    );
  }, "PopoverContentModal")
), b3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wn(function(l, r) {
    const s = sl(Es, l.__scopePopover), u = v.useRef(!1), f = v.useRef(!1);
    return /* @__PURE__ */ S.jsx(
      OE,
      {
        ...l,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (d) => {
          l.onCloseAutoFocus?.(d), d.defaultPrevented || (u.current || s.triggerRef.current?.focus(), d.preventDefault()), u.current = !1, f.current = !1;
        },
        onInteractOutside: (d) => {
          l.onInteractOutside?.(d), d.defaultPrevented || (u.current = !0, d.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = d.target;
          s.triggerRef.current?.contains(h) && d.preventDefault(), d.detail.originalEvent.type === "focusin" && f.current && d.preventDefault();
        }
      }
    );
  }, "PopoverContentNonModal")
), OE = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ wn(function(l, r) {
    const {
      __scopePopover: s,
      trapFocus: u,
      onOpenAutoFocus: f,
      onCloseAutoFocus: d,
      disableOutsidePointerEvents: h,
      onEscapeKeyDown: g,
      onPointerDownOutside: b,
      onFocusOutside: y,
      onInteractOutside: p,
      "aria-describedby": x,
      branchNodes: T,
      branchRegistry: w,
      ...A
    } = l, C = sl(Es, s), D = nc(s), [O, M] = v.useState(null), j = ke(r, M);
    return Ax(O), Gu(), /* @__PURE__ */ S.jsx($m, { registry: w, children: /* @__PURE__ */ S.jsx(
      Tx,
      {
        asChild: !0,
        loop: !0,
        trapped: u,
        branches: T,
        onMountAutoFocus: f,
        onUnmountAutoFocus: d,
        children: /* @__PURE__ */ S.jsx(
          bx,
          {
            asChild: !0,
            disableOutsidePointerEvents: h,
            onInteractOutside: p,
            onEscapeKeyDown: g,
            onPointerDownOutside: b,
            onFocusOutside: y,
            onDismiss: () => C.onOpenChange(!1),
            deferPointerDownOutside: !0,
            children: /* @__PURE__ */ S.jsx(
              P_,
              {
                "data-state": cp(C.open),
                role: "dialog",
                id: C.contentId,
                "aria-labelledby": C.titlePresent ? C.titleId : void 0,
                "aria-describedby": C.descriptionPresent ? DE(x, C.descriptionId) : x,
                ...D,
                ...A,
                ref: j,
                style: {
                  ...A.style,
                  "--radix-popover-content-transform-origin": "var(--radix-popper-transform-origin)",
                  "--radix-popover-content-available-width": "var(--radix-popper-available-width)",
                  "--radix-popover-content-available-height": "var(--radix-popper-available-height)",
                  "--radix-popover-trigger-width": "var(--radix-popper-anchor-width)",
                  "--radix-popover-trigger-height": "var(--radix-popper-anchor-height)"
                }
              }
            )
          }
        )
      }
    ) });
  }, "PopoverContentImpl")
), S3 = "PopoverClose", x3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ wn(function(l, r) {
    const { __scopePopover: s, ...u } = l, f = sl(S3, s);
    return /* @__PURE__ */ S.jsx(
      Ke.button,
      {
        type: "button",
        ...u,
        ref: r,
        onClick: je(l.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "PopoverClose")
);
function cp(a) {
  return a ? "open" : "closed";
}
wn(cp, "getState");
function DE(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const r of a)
    if (typeof r == "string")
      for (const s of String(r).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
wn(DE, "concatAriaDescribedby");
var E3 = Object.defineProperty, _e = (a, l) => E3(a, "name", { value: l, configurable: !0 }), bb = {
  Horizontal: "horizontal"
}, T3 = {
  LTR: "ltr"
}, ME = ["PageUp", "PageDown"], _E = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"], jE = {
  "from-left": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-right": ["Home", "PageDown", "ArrowDown", "ArrowRight"],
  "from-bottom": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-top": ["Home", "PageDown", "ArrowUp", "ArrowLeft"]
}, Ns = "Slider", [Ih, C3, A3] = /* @__PURE__ */ Xm(Ns), [fp, gz] = /* @__PURE__ */ yn(Ns, [
  A3
]), [w3, fr] = fp(Ns), R3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _e(function(l, r) {
    const {
      name: s,
      min: u = 0,
      max: f = 100,
      step: d = 1,
      orientation: h = bb.Horizontal,
      disabled: g = !1,
      minStepsBetweenThumbs: b = 0,
      preserveThumbOrder: y = !1,
      defaultValue: p = [u],
      value: x,
      onValueChange: T = /* @__PURE__ */ _e(() => {
      }, "onValueChange"),
      onValueCommit: w = /* @__PURE__ */ _e(() => {
      }, "onValueCommit"),
      inverted: A = !1,
      form: C,
      ...D
    } = l, O = v.useRef(/* @__PURE__ */ new Set()), M = v.useRef(0), j = v.useRef(!1), [P, K] = v.useState(null), Z = h === bb.Horizontal ? N3 : O3, [le, ee] = v.useState(null), se = ke(r, ee), [te = [], ue] = $l({
      prop: x,
      defaultProp: p,
      onChange: /* @__PURE__ */ _e((F) => {
        [...O.current][M.current]?.focus({
          preventScroll: !0,
          focusVisible: j.current
        }), j.current = !1, T(F);
      }, "onChange")
    }), me = v.useRef(te), ae = v.useRef(te);
    v.useEffect(() => {
      const F = C ? le?.ownerDocument.getElementById(C) : le?.closest("form");
      if (F instanceof HTMLFormElement) {
        const ne = /* @__PURE__ */ _e(() => ue(ae.current), "reset");
        return F.addEventListener("reset", ne), () => F.removeEventListener("reset", ne);
      }
    }, [le, C, ue]);
    function B(F) {
      const ne = YE(te, F);
      $(F, ne);
    }
    _e(B, "handleSlideStart");
    function q(F) {
      $(F, M.current);
    }
    _e(q, "handleSlideMove");
    function G() {
      String(te) !== String(me.current) && w(te);
    }
    _e(G, "handleSlideEnd");
    function $(F, ne, { commit: ve } = { commit: !1 }) {
      const ye = hp(d), R = fs(Math.round((F - u) / d) * d + u, ye), X = Lu(R, [u, f]), W = b * d;
      function J(he) {
        const be = y ? Lu(X, [
          he[ne - 1] === void 0 ? u : he[ne - 1] + W,
          he[ne + 1] === void 0 ? f : he[ne + 1] - W
        ]) : X, re = VE(he, be, ne);
        return GE(re, W) ? {
          nextValues: re,
          changedIndex: y ? ne : re.indexOf(be),
          hasChanged: String(re) !== String(he)
        } : null;
      }
      _e(J, "getNextValues");
      const de = J(te);
      de?.hasChanged && K(de.nextValues), ue((he = []) => {
        const be = J(he);
        return be ? (M.current = be.changedIndex, be.hasChanged && ve && w(be.nextValues), be.hasChanged ? be.nextValues : he) : he;
      });
    }
    return _e($, "updateValues"), /* @__PURE__ */ S.jsx(
      w3,
      {
        scope: l.__scopeSlider,
        name: s,
        disabled: g,
        min: u,
        max: f,
        valueIndexToChangeRef: M,
        thumbs: O.current,
        values: te,
        orientation: h,
        form: C,
        userRequestedValues: P,
        children: /* @__PURE__ */ S.jsx(Ih.Provider, { scope: l.__scopeSlider, children: /* @__PURE__ */ S.jsx(Ih.Slot, { scope: l.__scopeSlider, children: /* @__PURE__ */ S.jsx(
          Z,
          {
            "aria-disabled": g,
            "data-disabled": g ? "" : void 0,
            ...D,
            ref: se,
            onPointerDown: je(D.onPointerDown, () => {
              g || (me.current = te, j.current = !1);
            }),
            min: u,
            max: f,
            inverted: A,
            onSlideStart: g ? void 0 : B,
            onSlideMove: g ? void 0 : q,
            onSlideEnd: g ? void 0 : G,
            onHomeKeyDown: () => {
              g || (j.current = !0, $(u, 0, { commit: !0 }));
            },
            onEndKeyDown: () => {
              g || (j.current = !0, $(f, te.length - 1, { commit: !0 }));
            },
            onStepKeyDown: ({ event: F, direction: ne }) => {
              if (!g) {
                j.current = !0;
                const R = ME.includes(F.key) || F.shiftKey && _E.includes(F.key) ? 10 : 1, X = M.current, W = te[X], J = XE(W, {
                  min: u,
                  step: d,
                  direction: ne,
                  multiplier: R
                });
                $(J, X, { commit: !0 });
              }
            }
          }
        ) }) })
      }
    );
  }, "Slider")
), [zE, UE] = fp(Ns, {
  startEdge: "left",
  endEdge: "right",
  size: "width",
  direction: 1
}), N3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _e(function(l, r) {
    const {
      min: s,
      max: u,
      dir: f,
      inverted: d,
      onSlideStart: h,
      onSlideMove: g,
      onSlideEnd: b,
      onStepKeyDown: y,
      ...p
    } = l, [x, T] = v.useState(null), w = ke(r, T), A = v.useRef(void 0), C = ku(f), D = C === T3.LTR, O = D && !d || !D && d;
    function M(j) {
      const P = A.current || x.getBoundingClientRect(), K = [0, P.width], Z = ac(K, O ? [s, u] : [u, s]);
      return A.current = P, Z(j - P.left);
    }
    return _e(M, "getValueFromPointer"), /* @__PURE__ */ S.jsx(
      zE,
      {
        scope: l.__scopeSlider,
        startEdge: O ? "left" : "right",
        endEdge: O ? "right" : "left",
        direction: O ? 1 : -1,
        size: "width",
        children: /* @__PURE__ */ S.jsx(
          BE,
          {
            dir: C,
            "data-orientation": "horizontal",
            ...p,
            ref: w,
            style: {
              ...p.style,
              "--radix-slider-thumb-transform": "translateX(-50%)"
            },
            onSlideStart: (j) => {
              const P = M(j.clientX);
              h?.(P);
            },
            onSlideMove: (j) => {
              const P = M(j.clientX);
              g?.(P);
            },
            onSlideEnd: () => {
              A.current = void 0, b?.();
            },
            onStepKeyDown: (j) => {
              const K = jE[O ? "from-left" : "from-right"].includes(j.key);
              y?.({ event: j, direction: K ? -1 : 1 });
            }
          }
        )
      }
    );
  }, "SliderHorizontal")
), O3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ _e(function(l, r) {
    const {
      min: s,
      max: u,
      inverted: f,
      onSlideStart: d,
      onSlideMove: h,
      onSlideEnd: g,
      onStepKeyDown: b,
      ...y
    } = l, p = v.useRef(null), x = ke(r, p), T = v.useRef(void 0), w = !f;
    function A(C) {
      const D = T.current || p.current.getBoundingClientRect(), O = [0, D.height], j = ac(O, w ? [u, s] : [s, u]);
      return T.current = D, j(C - D.top);
    }
    return _e(A, "getValueFromPointer"), /* @__PURE__ */ S.jsx(
      zE,
      {
        scope: l.__scopeSlider,
        startEdge: w ? "bottom" : "top",
        endEdge: w ? "top" : "bottom",
        size: "height",
        direction: w ? 1 : -1,
        children: /* @__PURE__ */ S.jsx(
          BE,
          {
            "data-orientation": "vertical",
            ...y,
            ref: x,
            style: {
              ...y.style,
              "--radix-slider-thumb-transform": "translateY(50%)"
            },
            onSlideStart: (C) => {
              const D = A(C.clientY);
              d?.(D);
            },
            onSlideMove: (C) => {
              const D = A(C.clientY);
              h?.(D);
            },
            onSlideEnd: () => {
              T.current = void 0, g?.();
            },
            onStepKeyDown: (C) => {
              const O = jE[w ? "from-bottom" : "from-top"].includes(C.key);
              b?.({ event: C, direction: O ? -1 : 1 });
            }
          }
        )
      }
    );
  }, "SliderVertical")
), BE = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ _e(function(l, r) {
    const {
      __scopeSlider: s,
      onSlideStart: u,
      onSlideMove: f,
      onSlideEnd: d,
      onHomeKeyDown: h,
      onEndKeyDown: g,
      onStepKeyDown: b,
      ...y
    } = l, p = fr(Ns, s);
    return /* @__PURE__ */ S.jsx(
      Ke.span,
      {
        ...y,
        ref: r,
        onKeyDown: je(l.onKeyDown, (x) => {
          x.key === "Home" ? (h(x), x.preventDefault()) : x.key === "End" ? (g(x), x.preventDefault()) : ME.concat(_E).includes(x.key) && (b(x), x.preventDefault());
        }),
        onPointerDown: je(l.onPointerDown, (x) => {
          const T = x.target;
          T.setPointerCapture(x.pointerId), x.preventDefault(), p.thumbs.has(T) ? T.focus({ preventScroll: !0, focusVisible: !1 }) : u(x);
        }),
        onPointerMove: je(l.onPointerMove, (x) => {
          x.target.hasPointerCapture(x.pointerId) && f(x);
        }),
        onPointerUp: je(l.onPointerUp, (x) => {
          const T = x.target;
          T.hasPointerCapture(x.pointerId) && (T.releasePointerCapture(x.pointerId), d(x));
        })
      }
    );
  }, "SliderImpl")
), D3 = "SliderTrack", M3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ _e(function(l, r) {
    const { __scopeSlider: s, ...u } = l, f = fr(D3, s);
    return /* @__PURE__ */ S.jsx(
      Ke.span,
      {
        "data-disabled": f.disabled ? "" : void 0,
        "data-orientation": f.orientation,
        ...u,
        ref: r
      }
    );
  }, "SliderTrack")
), Sb = "SliderRange", _3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ _e(function(l, r) {
    const { __scopeSlider: s, ...u } = l, f = fr(Sb, s), d = UE(Sb, s), h = v.useRef(null), g = ke(r, h), b = f.values.length, y = f.values.map(
      (T) => dp(T, f.min, f.max)
    ), p = b > 1 ? Math.min(...y) : 0, x = 100 - Math.max(...y);
    return /* @__PURE__ */ S.jsx(
      Ke.span,
      {
        "data-orientation": f.orientation,
        "data-disabled": f.disabled ? "" : void 0,
        ...u,
        ref: g,
        style: {
          ...l.style,
          [d.startEdge]: p + "%",
          [d.endEdge]: x + "%"
        }
      }
    );
  }, "SliderRange")
), j3 = "SliderThumb", [z3, LE] = fp(j3), U3 = "SliderThumbProvider";
function HE(a) {
  const {
    __scopeSlider: l,
    name: r,
    children: s,
    // @ts-expect-error internal render prop
    internal_do_not_use_render: u
  } = a, f = fr(U3, l), d = C3(l), [h, g] = v.useState(null), b = v.useMemo(
    () => h ? d().findIndex((C) => C.ref.current === h) : -1,
    [d, h]
  ), y = Zu(h), p = h ? !!f.form || !!h.closest("form") : !0, x = f.values[b], T = r ?? (f.name ? f.name + (f.values.length > 1 ? "[]" : "") : void 0), w = x === void 0 ? 0 : dp(x, f.min, f.max);
  v.useEffect(() => {
    if (h)
      return f.thumbs.add(h), () => {
        f.thumbs.delete(h);
      };
  }, [h, f.thumbs]);
  const A = {
    value: x,
    name: T,
    form: f.form,
    isFormControl: p,
    index: b,
    thumb: h,
    onThumbChange: g,
    percent: w,
    size: y
  };
  return /* @__PURE__ */ S.jsx(z3, { scope: l, ...A, children: KE(u) ? u(A) : s });
}
_e(HE, "SliderThumbProvider");
var ph = "SliderThumbTrigger", B3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _e(function(l, r) {
    const { __scopeSlider: s, ...u } = l, f = fr(ph, s), d = UE(ph, s), { index: h, value: g, percent: b, size: y, onThumbChange: p } = LE(
      ph,
      s
    ), x = ke(r, p), T = qE(h, f.values.length), w = y?.[d.size], A = w ? PE(w, b, d.direction) : 0;
    return /* @__PURE__ */ S.jsx(
      "span",
      {
        style: {
          transform: "var(--radix-slider-thumb-transform)",
          position: "absolute",
          [d.startEdge]: `calc(${b}% + ${A}px)`
        },
        children: /* @__PURE__ */ S.jsx(Ih.ItemSlot, { scope: s, children: /* @__PURE__ */ S.jsx(
          Ke.span,
          {
            role: "slider",
            "aria-label": l["aria-label"] || T,
            "aria-valuemin": f.min,
            "aria-valuenow": g,
            "aria-valuemax": f.max,
            "aria-orientation": f.orientation,
            "data-orientation": f.orientation,
            "data-disabled": f.disabled ? "" : void 0,
            tabIndex: f.disabled ? void 0 : 0,
            ...u,
            ref: x,
            style: g === void 0 ? { display: "none" } : l.style,
            onFocus: je(l.onFocus, () => {
              f.valueIndexToChangeRef.current = h;
            })
          }
        ) })
      }
    );
  }, "SliderThumbTrigger")
), L3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ _e(function(l, r) {
    const { __scopeSlider: s, name: u, ...f } = l;
    return /* @__PURE__ */ S.jsx(
      HE,
      {
        __scopeSlider: s,
        name: u,
        internal_do_not_use_render: ({ index: d, isFormControl: h }) => /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
          /* @__PURE__ */ S.jsx(
            B3,
            {
              ...f,
              ref: r,
              __scopeSlider: s
            }
          ),
          h ? /* @__PURE__ */ S.jsx(
            H3,
            {
              __scopeSlider: s
            },
            d
          ) : null
        ] })
      }
    );
  }, "SliderThumb")
), xb = "SliderBubbleInput", H3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ _e(function({ __scopeSlider: l, onInput: r, ...s }, u) {
    const { index: f, value: d, name: h, form: g } = LE(xb, l), { userRequestedValues: b } = fr(xb, l), y = v.useRef(null), p = ke(y, u), x = v.useRef(!1), T = v.useRef(d), w = v.useRef(b), A = v.useRef(b);
    return v.useEffect(() => {
      const C = y.current;
      if (!C)
        return;
      const D = window.HTMLInputElement.prototype, M = Object.getOwnPropertyDescriptor(D, "value").set, j = T.current, P = j !== d;
      T.current = d;
      const K = b !== A.current;
      if (A.current = b, P && M) {
        const z = b !== w.current;
        w.current = b;
        const Z = b?.[f], le = z && (K && Z !== j || Z === d);
        x.current = !le;
        const ee = new Event("input", { bubbles: !0 });
        M.call(C, d), C.dispatchEvent(ee), x.current = !1;
      }
    }, [f, d, b]), /* @__PURE__ */ S.jsx(
      Ke.input,
      {
        style: { display: "none" },
        name: h,
        form: g,
        ...s,
        ref: p,
        defaultValue: d,
        onInput: je(r, (C) => {
          x.current && C.stopPropagation();
        })
      }
    );
  }, "SliderBubbleInput")
);
function VE(a = [], l, r) {
  const s = [...a];
  return s[r] = l, s.sort((u, f) => u - f);
}
_e(VE, "getNextSortedValues");
function dp(a, l, r) {
  const f = 100 / (r - l) * (a - l);
  return Lu(f, [0, 100]);
}
_e(dp, "convertValueToPercentage");
function qE(a, l) {
  return l > 2 ? `Value ${a + 1} of ${l}` : l === 2 ? ["Minimum", "Maximum"][a] : void 0;
}
_e(qE, "getLabel");
function YE(a, l) {
  if (a.length === 1) return 0;
  const r = a.map((u) => Math.abs(u - l)), s = Math.min(...r);
  return r.indexOf(s);
}
_e(YE, "getClosestValueIndex");
function PE(a, l, r) {
  const s = a / 2, f = ac([0, 50], [0, s]);
  return (s - f(l) * r) * r;
}
_e(PE, "getThumbInBoundsOffset");
function kE(a) {
  return a.slice(0, -1).map((l, r) => a[r + 1] - l);
}
_e(kE, "getStepsBetweenValues");
function GE(a, l) {
  if (l > 0) {
    const r = kE(a);
    return Math.min(...r) >= l;
  }
  return !0;
}
_e(GE, "hasMinStepsBetweenValues");
function ac(a, l) {
  return (r) => {
    if (a[0] === a[1] || l[0] === l[1]) return l[0];
    const s = (l[1] - l[0]) / (a[1] - a[0]);
    return l[0] + s * (r - a[0]);
  };
}
_e(ac, "linearScale");
function hp(a) {
  if (!Number.isFinite(a)) return 0;
  const l = a.toString();
  if (l.includes("e")) {
    const [s, u] = l.split("e"), f = s.split(".")[1] || "", d = Number(u);
    return Math.max(0, f.length - d);
  }
  const r = l.split(".")[1];
  return r ? r.length : 0;
}
_e(hp, "getDecimalCount");
function fs(a, l) {
  const r = Math.pow(10, l);
  return Math.round(a * r) / r;
}
_e(fs, "roundValue");
function XE(a, {
  min: l,
  step: r,
  direction: s,
  multiplier: u
}) {
  const f = hp(r), d = (a - l) / r, h = Math.round(d), g = fs(h * r + l, f) === fs(a, f);
  let b;
  return g ? b = h + u * s : s > 0 ? b = Math.ceil(d) : b = Math.floor(d), fs(b * r + l, f);
}
_e(XE, "getNextStepValue");
function KE(a) {
  return typeof a == "function";
}
_e(KE, "isFunction");
var V3 = Object.defineProperty, al = (a, l) => V3(a, "name", { value: l, configurable: !0 }), mp = "Switch", [q3, vz] = /* @__PURE__ */ yn(mp), [Y3, pp] = q3(mp);
function ZE(a) {
  const {
    __scopeSwitch: l,
    checked: r,
    children: s,
    defaultChecked: u,
    disabled: f,
    form: d,
    name: h,
    onCheckedChange: g,
    required: b,
    value: y = "on",
    // @ts-expect-error
    internal_do_not_use_render: p
  } = a, [x, T] = $l({
    prop: r,
    defaultProp: u ?? !1,
    onChange: g,
    caller: mp
  }), [w, A] = v.useState(null), [C, D] = v.useState(null), [O, M] = v.useState(null), j = w ? !!d || !!w.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !0
  ), P = {
    checked: x,
    setChecked: T,
    disabled: f,
    control: w,
    setControl: A,
    name: h,
    form: d,
    value: y,
    userClick: O,
    onUserClick: M,
    required: b,
    defaultChecked: u,
    isFormControl: j,
    bubbleInput: C,
    setBubbleInput: D
  };
  return /* @__PURE__ */ S.jsx(Y3, { scope: l, ...P, children: $E(p) ? p(P) : s });
}
al(ZE, "SwitchProvider");
var P3 = "SwitchTrigger", k3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ al(function({ __scopeSwitch: l, onClick: r, ...s }, u) {
    const {
      control: f,
      form: d,
      value: h,
      disabled: g,
      checked: b,
      required: y,
      setControl: p,
      setChecked: x,
      onUserClick: T,
      isFormControl: w,
      bubbleInput: A
    } = pp(P3, l), C = ke(u, p), D = v.useRef(b);
    return v.useEffect(() => {
      const O = d ? f?.ownerDocument.getElementById(d) : f?.form;
      if (O instanceof HTMLFormElement) {
        const M = /* @__PURE__ */ al(() => x(D.current), "reset");
        return O.addEventListener("reset", M), () => O.removeEventListener("reset", M);
      }
    }, [f, d, x]), /* @__PURE__ */ S.jsx(
      Ke.button,
      {
        type: "button",
        role: "switch",
        "aria-checked": b,
        "aria-required": y,
        "data-state": gp(b),
        "data-disabled": g ? "" : void 0,
        disabled: g,
        value: h,
        ...s,
        ref: C,
        onClick: je(r, (O) => {
          const M = O.isPropagationStopped();
          T({ requestedChecked: !b, hasConsumerStoppedPropagation: M }), x((j) => !j), A && w && (M || O.stopPropagation());
        })
      }
    );
  }, "SwitchTrigger")
), G3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ al(function(l, r) {
    const {
      __scopeSwitch: s,
      name: u,
      checked: f,
      defaultChecked: d,
      required: h,
      disabled: g,
      value: b,
      onCheckedChange: y,
      form: p,
      ...x
    } = l;
    return /* @__PURE__ */ S.jsx(
      ZE,
      {
        __scopeSwitch: s,
        checked: f,
        defaultChecked: d,
        disabled: g,
        required: h,
        onCheckedChange: y,
        name: u,
        form: p,
        value: b,
        internal_do_not_use_render: ({ isFormControl: T }) => /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
          /* @__PURE__ */ S.jsx(
            k3,
            {
              ...x,
              ref: r,
              __scopeSwitch: s
            }
          ),
          T && /* @__PURE__ */ S.jsx(
            $3,
            {
              __scopeSwitch: s
            }
          )
        ] })
      }
    );
  }, "Switch")
), X3 = "SwitchThumb", K3 = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ al(function(l, r) {
    const { __scopeSwitch: s, ...u } = l, f = pp(X3, s);
    return /* @__PURE__ */ S.jsx(
      Ke.span,
      {
        "data-state": gp(f.checked),
        "data-disabled": f.disabled ? "" : void 0,
        ...u,
        ref: r
      }
    );
  }, "SwitchThumb")
), Z3 = "SwitchBubbleInput", $3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ al(function({ __scopeSwitch: l, onClick: r, ...s }, u) {
    const {
      control: f,
      userClick: d,
      checked: h,
      defaultChecked: g,
      required: b,
      disabled: y,
      name: p,
      value: x,
      form: T,
      bubbleInput: w,
      setBubbleInput: A
    } = pp(Z3, l), C = ke(u, A), D = Zu(f), O = v.useRef(!1), M = v.useRef(h), j = v.useRef(d), P = v.useRef(null);
    v.useEffect(() => {
      const z = w;
      if (!z) return;
      const Z = window.HTMLInputElement.prototype, ee = Object.getOwnPropertyDescriptor(
        Z,
        "checked"
      ).set;
      if (!ee)
        return;
      const se = M.current !== h;
      M.current = h;
      const te = d !== null && d !== j.current;
      if (j.current = d, te)
        P.current = se ? null : d, se && ee.call(z, h), z.dispatchEvent(
          new Event("click", { bubbles: !d.hasConsumerStoppedPropagation })
        );
      else if (se) {
        const ue = P.current;
        P.current = null;
        const me = ue?.requestedChecked === h;
        O.current = !0, ee.call(z, h), z.dispatchEvent(
          new Event("click", {
            bubbles: !(me && ue.hasConsumerStoppedPropagation)
          })
        ), O.current = !1;
      }
    }, [w, h, d]);
    const K = v.useRef(h);
    return /* @__PURE__ */ S.jsx(
      Ke.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: g ?? K.current,
        required: b,
        disabled: y,
        name: p,
        value: x,
        form: T,
        ...s,
        tabIndex: -1,
        ref: C,
        onClick: je(r, (z) => {
          O.current && z.stopPropagation();
        }),
        style: {
          ...s.style,
          ...D,
          position: "absolute",
          pointerEvents: "none",
          opacity: 0,
          margin: 0,
          // We transform because the input is absolutely positioned but we have
          // rendered it **after** the button. This pulls it back to sit on top
          // of the button.
          transform: "translateX(-100%)"
        }
      }
    );
  }, "SwitchBubbleInput")
);
function $E(a) {
  return typeof a == "function";
}
al($E, "isFunction");
function gp(a) {
  return a ? "checked" : "unchecked";
}
al(gp, "getState");
var F3 = Object.defineProperty, dr = (a, l) => F3(a, "name", { value: l, configurable: !0 }), FE = {
  Automatic: "automatic",
  Manual: "manual"
}, vp = "Tabs", [Q3, yz] = /* @__PURE__ */ yn(vp, [
  TE
]), QE = TE(), [I3, yp] = Q3(vp), J3 = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ dr(function(l, r) {
    const {
      __scopeTabs: s,
      value: u,
      onValueChange: f,
      defaultValue: d,
      orientation: h = "horizontal",
      dir: g,
      activationMode: b = FE.Automatic,
      ...y
    } = l, p = ku(g), [x, T] = $l({
      prop: u,
      onChange: f,
      defaultProp: d ?? "",
      caller: vp
    });
    return /* @__PURE__ */ S.jsx(
      I3,
      {
        scope: s,
        baseId: ua(),
        value: x,
        onValueChange: T,
        orientation: h,
        dir: p,
        activationMode: b,
        children: /* @__PURE__ */ S.jsx(
          Ke.div,
          {
            dir: p,
            "data-orientation": h,
            ...y,
            ref: r
          }
        )
      }
    );
  }, "Tabs")
), W3 = "TabsList", ej = /* @__PURE__ */ v.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ dr(function(l, r) {
    const { __scopeTabs: s, loop: u = !0, ...f } = l, d = yp(W3, s), h = QE(s);
    return /* @__PURE__ */ S.jsx(
      W_,
      {
        asChild: !0,
        ...h,
        orientation: d.orientation,
        dir: d.dir,
        loop: u,
        children: /* @__PURE__ */ S.jsx(
          Ke.div,
          {
            role: "tablist",
            "aria-orientation": d.orientation,
            ...f,
            ref: r
          }
        )
      }
    );
  }, "TabsList")
), tj = "TabsTrigger", nj = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ dr(function(l, r) {
    const { __scopeTabs: s, value: u, disabled: f = !1, ...d } = l, h = yp(tj, s), g = QE(s), b = bp(h.baseId, u), y = Sp(h.baseId, u), p = u === h.value;
    return /* @__PURE__ */ S.jsx(
      n3,
      {
        asChild: !0,
        ...g,
        focusable: !f,
        active: p,
        children: /* @__PURE__ */ S.jsx(
          Ke.button,
          {
            type: "button",
            role: "tab",
            "aria-selected": p,
            "aria-controls": y,
            "data-state": p ? "active" : "inactive",
            "data-disabled": f ? "" : void 0,
            disabled: f,
            id: b,
            ...d,
            ref: r,
            onMouseDown: je(l.onMouseDown, (x) => {
              !f && x.button === 0 && x.ctrlKey === !1 ? (x.currentTarget.focus(), h.onValueChange(u)) : x.preventDefault();
            }),
            onKeyDown: je(l.onKeyDown, (x) => {
              f || x.target !== x.currentTarget || [" ", "Enter"].includes(x.key) && h.onValueChange(u);
            }),
            onFocus: je(l.onFocus, () => {
              const x = h.activationMode !== FE.Manual;
              !p && !f && x && h.onValueChange(u);
            })
          }
        )
      }
    );
  }, "TabsTrigger")
), aj = "TabsContent", lj = /* @__PURE__ */ v.forwardRef(
  /* @__PURE__ */ dr(function(l, r) {
    const { __scopeTabs: s, value: u, forceMount: f, children: d, ...h } = l, g = yp(aj, s), b = bp(g.baseId, u), y = Sp(g.baseId, u), p = u === g.value, x = v.useRef(p);
    return v.useEffect(() => {
      const T = requestAnimationFrame(() => x.current = !1);
      return () => cancelAnimationFrame(T);
    }, []), /* @__PURE__ */ S.jsx(or, { present: f || p, children: ({ present: T }) => /* @__PURE__ */ S.jsx(
      Ke.div,
      {
        "data-state": p ? "active" : "inactive",
        "data-orientation": g.orientation,
        role: "tabpanel",
        "aria-labelledby": b,
        hidden: !T,
        id: y,
        tabIndex: 0,
        ...h,
        ref: r,
        style: {
          ...l.style,
          animationDuration: x.current ? "0s" : void 0
        },
        children: T && d
      }
    ) });
  }, "TabsContent")
);
function bp(a, l) {
  return `${a}-trigger-${l}`;
}
dr(bp, "makeTriggerId");
function Sp(a, l) {
  return `${a}-content-${l}`;
}
dr(Sp, "makeContentId");
var ij = Object.defineProperty, ol = (a, l) => ij(a, "name", { value: l, configurable: !0 }), [xp, bz] = /* @__PURE__ */ yn("Tooltip", [
  Wu
]);
Wu();
var rj = "TooltipProvider", sj = 700, [oj, Sz] = xp(rj), uj = /* @__PURE__ */ ol((a) => {
  const {
    __scopeTooltip: l,
    delayDuration: r = sj,
    skipDelayDuration: s = 300,
    disableHoverableContent: u = !1,
    children: f
  } = a, d = v.useRef(!0), h = v.useRef(!1), g = v.useRef(0);
  return v.useEffect(() => {
    const b = g.current;
    return () => window.clearTimeout(b);
  }, []), /* @__PURE__ */ S.jsx(
    oj,
    {
      scope: l,
      isOpenDelayedRef: d,
      delayDuration: r,
      onOpen: v.useCallback(() => {
        s <= 0 || (window.clearTimeout(g.current), d.current = !1);
      }, [s]),
      onClose: v.useCallback(() => {
        s <= 0 || (window.clearTimeout(g.current), g.current = window.setTimeout(
          () => d.current = !0,
          s
        ));
      }, [s]),
      isPointerInTransitRef: h,
      onPointerInTransitChange: v.useCallback((b) => {
        h.current = b;
      }, []),
      disableHoverableContent: u,
      children: f
    }
  );
}, "TooltipProvider"), cj = "Tooltip", [xz, Ez] = xp(cj), fj = "TooltipPortal", [Tz, Cz] = xp(fj, {
  forceMount: void 0
});
function dj(a, l) {
  const r = Math.abs(l.top - a.y), s = Math.abs(l.bottom - a.y), u = Math.abs(l.right - a.x), f = Math.abs(l.left - a.x);
  switch (Math.min(r, s, u, f)) {
    case f:
      return "left";
    case u:
      return "right";
    case r:
      return "top";
    case s:
      return "bottom";
    default:
      throw new Error("unreachable");
  }
}
ol(dj, "getExitSideFromRect");
function hj(a, l, r = 5) {
  const s = [];
  switch (l) {
    case "top":
      s.push(
        { x: a.x - r, y: a.y + r },
        { x: a.x + r, y: a.y + r }
      );
      break;
    case "bottom":
      s.push(
        { x: a.x - r, y: a.y - r },
        { x: a.x + r, y: a.y - r }
      );
      break;
    case "left":
      s.push(
        { x: a.x + r, y: a.y - r },
        { x: a.x + r, y: a.y + r }
      );
      break;
    case "right":
      s.push(
        { x: a.x - r, y: a.y - r },
        { x: a.x - r, y: a.y + r }
      );
      break;
  }
  return s;
}
ol(hj, "getPaddedExitPoints");
function mj(a) {
  const { top: l, right: r, bottom: s, left: u } = a;
  return [
    { x: u, y: l },
    { x: r, y: l },
    { x: r, y: s },
    { x: u, y: s }
  ];
}
ol(mj, "getPointsFromRect");
function pj(a, l) {
  const { x: r, y: s } = a;
  let u = !1;
  for (let f = 0, d = l.length - 1; f < l.length; d = f++) {
    const h = l[f], g = l[d], b = h.x, y = h.y, p = g.x, x = g.y;
    y > s != x > s && r < (p - b) * (s - y) / (x - y) + b && (u = !u);
  }
  return u;
}
ol(pj, "isPointInPolygon");
function gj(a) {
  const l = a.slice();
  return l.sort((r, s) => r.x < s.x ? -1 : r.x > s.x ? 1 : r.y < s.y ? -1 : r.y > s.y ? 1 : 0), IE(l);
}
ol(gj, "getHull");
function IE(a) {
  if (a.length <= 1) return a.slice();
  const l = [];
  for (let s = 0; s < a.length; s++) {
    const u = a[s];
    for (; l.length >= 2; ) {
      const f = l[l.length - 1], d = l[l.length - 2];
      if ((f.x - d.x) * (u.y - d.y) >= (f.y - d.y) * (u.x - d.x)) l.pop();
      else break;
    }
    l.push(u);
  }
  l.pop();
  const r = [];
  for (let s = a.length - 1; s >= 0; s--) {
    const u = a[s];
    for (; r.length >= 2; ) {
      const f = r[r.length - 1], d = r[r.length - 2];
      if ((f.x - d.x) * (u.y - d.y) >= (f.y - d.y) * (u.x - d.x)) r.pop();
      else break;
    }
    r.push(u);
  }
  return r.pop(), l.length === 1 && r.length === 1 && l[0].x === r[0].x && l[0].y === r[0].y ? l : l.concat(r);
}
ol(IE, "getHullPresorted");
function vj(...a) {
  const l = /* @__PURE__ */ new Set();
  for (const r of a)
    if (typeof r == "string")
      for (const s of String(r).trim().split(/\s+/))
        s && l.add(s);
  return l.size > 0 ? Array.from(l).join(" ") : void 0;
}
ol(vj, "concatAriaDescribedby");
var gh = { exports: {} };
/*!
	Copyright (c) 2018 Jed Watson.
	Licensed under the MIT License (MIT), see
	http://jedwatson.github.io/classnames
*/
var Eb;
function yj() {
  return Eb || (Eb = 1, (function(a) {
    (function() {
      var l = {}.hasOwnProperty;
      function r() {
        for (var f = "", d = 0; d < arguments.length; d++) {
          var h = arguments[d];
          h && (f = u(f, s(h)));
        }
        return f;
      }
      function s(f) {
        if (typeof f == "string" || typeof f == "number")
          return f;
        if (typeof f != "object")
          return "";
        if (Array.isArray(f))
          return r.apply(null, f);
        if (f.toString !== Object.prototype.toString && !f.toString.toString().includes("[native code]"))
          return f.toString();
        var d = "";
        for (var h in f)
          l.call(f, h) && f[h] && (d = u(d, h));
        return d;
      }
      function u(f, d) {
        return d ? f ? f + " " + d : f + d : f;
      }
      a.exports ? (r.default = r, a.exports = r) : window.classNames = r;
    })();
  })(gh)), gh.exports;
}
var bj = yj();
const He = /* @__PURE__ */ Db(bj), Xn = { asChild: { type: "boolean" } }, Pl = { width: { type: "string", className: "rt-r-w", customProperties: ["--width"], responsive: !0 }, minWidth: { type: "string", className: "rt-r-min-w", customProperties: ["--min-width"], responsive: !0 }, maxWidth: { type: "string", className: "rt-r-max-w", customProperties: ["--max-width"], responsive: !0 } }, Ep = { height: { type: "string", className: "rt-r-h", customProperties: ["--height"], responsive: !0 }, minHeight: { type: "string", className: "rt-r-min-h", customProperties: ["--min-height"], responsive: !0 }, maxHeight: { type: "string", className: "rt-r-max-h", customProperties: ["--max-height"], responsive: !0 } }, Sj = ["1", "2", "3", "4"], JE = { ...Xn, align: { type: "enum", className: "rt-r-align", values: ["start", "center"], default: "center" }, size: { type: "enum", className: "rt-r-size", values: Sj, default: "3", responsive: !0 }, width: Pl.width, minWidth: Pl.minWidth, maxWidth: { ...Pl.maxWidth, default: "600px" }, ...Ep }, WE = ["gray", "gold", "bronze", "brown", "yellow", "amber", "orange", "tomato", "red", "ruby", "crimson", "pink", "plum", "purple", "violet", "iris", "indigo", "blue", "cyan", "teal", "jade", "green", "grass", "lime", "mint", "sky"], ul = { color: { type: "enum", values: WE, default: void 0 } }, e2 = { color: { type: "enum", values: WE, default: "" } }, Ql = { highContrast: { type: "boolean", className: "rt-high-contrast", default: void 0 } }, xj = ["normal", "start", "end", "both"], t2 = { trim: { type: "enum", className: "rt-r-lt", values: xj, responsive: !0 } }, Ej = ["left", "center", "right"], n2 = { align: { type: "enum", className: "rt-r-ta", values: Ej, responsive: !0 } }, Tj = ["wrap", "nowrap", "pretty", "balance"], a2 = { wrap: { type: "enum", className: "rt-r-tw", values: Tj, responsive: !0 } }, l2 = { truncate: { type: "boolean", className: "rt-truncate" } }, Cj = ["light", "regular", "medium", "bold"], i2 = { weight: { type: "enum", className: "rt-r-weight", values: Cj, responsive: !0 } }, Aj = ["h1", "h2", "h3", "h4", "h5", "h6"], wj = ["1", "2", "3", "4", "5", "6", "7", "8", "9"], Rj = { as: { type: "enum", values: Aj, default: "h1" }, ...Xn, size: { type: "enum", className: "rt-r-size", values: wj, default: "6", responsive: !0 }, ...i2, ...n2, ...t2, ...l2, ...a2, ...ul, ...Ql }, Nj = ["initial", "xs", "sm", "md", "lg", "xl"], Tp = new Set(Nj);
function r2(a, l) {
  return Object.prototype.hasOwnProperty.call(a, l);
}
function ds(a) {
  return typeof a == "object" && a !== null && Object.keys(a).some((l) => Tp.has(l));
}
function Oj({ className: a, customProperties: l, ...r }) {
  const s = s2({ allowArbitraryValues: !0, className: a, ...r }), u = Dj({ customProperties: l, ...r });
  return [s, u];
}
function s2({ allowArbitraryValues: a, value: l, className: r, propValues: s, parseValue: u = (f) => f }) {
  const f = [];
  if (l) {
    if (typeof l == "string" && s.includes(l)) return Tb(r, l, u);
    if (ds(l)) {
      const d = l;
      for (const h in d) {
        if (!r2(d, h) || !Tp.has(h)) continue;
        const g = d[h];
        if (g !== void 0) {
          if (s.includes(g)) {
            const b = Tb(r, g, u), y = h === "initial" ? b : `${h}:${b}`;
            f.push(y);
          } else if (a) {
            const b = h === "initial" ? r : `${h}:${r}`;
            f.push(b);
          }
        }
      }
      return f.join(" ");
    }
    if (a) return r;
  }
}
function Tb(a, l, r) {
  const s = a ? "-" : "", u = r(l), f = u?.startsWith("-"), d = f ? "-" : "", h = f ? u?.substring(1) : u;
  return `${d}${a}${s}${h}`;
}
function Dj({ customProperties: a, value: l, propValues: r, parseValue: s = (u) => u }) {
  let u = {};
  if (!(!l || typeof l == "string" && r.includes(l))) {
    if (typeof l == "string" && (u = Object.fromEntries(a.map((f) => [f, l]))), ds(l)) {
      const f = l;
      for (const d in f) {
        if (!r2(f, d) || !Tp.has(d)) continue;
        const h = f[d];
        if (!r.includes(h)) for (const g of a) u = { [d === "initial" ? g : `${g}-${d}`]: h, ...u };
      }
    }
    for (const f in u) {
      const d = u[f];
      d !== void 0 && (u[f] = s(d));
    }
    return u;
  }
}
function Cb(...a) {
  let l = {};
  for (const r of a) r && (l = { ...l, ...r });
  return Object.keys(l).length ? l : void 0;
}
function Mj(...a) {
  return Object.assign({}, ...a);
}
function et(a, ...l) {
  let r, s;
  const u = { ...a }, f = Mj(...l);
  for (const d in f) {
    let h = u[d];
    const g = f[d];
    if (g.default !== void 0 && h === void 0 && (h = g.default), g.type === "enum" && ![g.default, ...g.values].includes(h) && !ds(h) && (h = g.default), u[d] = h, "className" in g && g.className) {
      delete u[d];
      const b = "responsive" in g;
      if (!h || ds(h) && !b) continue;
      if (ds(h) && (g.default !== void 0 && h.initial === void 0 && (h.initial = g.default), g.type === "enum" && ([g.default, ...g.values].includes(h.initial) || (h.initial = g.default))), g.type === "enum") {
        const y = s2({ allowArbitraryValues: !1, value: h, className: g.className, propValues: g.values, parseValue: g.parseValue });
        r = He(r, y);
        continue;
      }
      if (g.type === "string" || g.type === "enum | string") {
        const y = g.type === "string" ? [] : g.values, [p, x] = Oj({ className: g.className, customProperties: g.customProperties, propValues: y, parseValue: g.parseValue, value: h });
        s = Cb(s, x), r = He(r, p);
        continue;
      }
      if (g.type === "boolean" && h) {
        r = He(r, g.className);
        continue;
      }
    }
  }
  return u.className = He(r, a.className), u.style = Cb(s, a.style), u;
}
const Ul = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "-1", "-2", "-3", "-4", "-5", "-6", "-7", "-8", "-9"], wt = { m: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-m", customProperties: ["--m"] }, mx: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-mx", customProperties: ["--ml", "--mr"] }, my: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-my", customProperties: ["--mt", "--mb"] }, mt: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-mt", customProperties: ["--mt"] }, mr: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-mr", customProperties: ["--mr"] }, mb: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-mb", customProperties: ["--mb"] }, ml: { type: "enum | string", values: Ul, responsive: !0, className: "rt-r-ml", customProperties: ["--ml"] } }, lc = v.forwardRef((a, l) => {
  const { children: r, className: s, asChild: u, as: f = "h1", color: d, ...h } = et(a, Rj, wt);
  return v.createElement(il, { "data-accent-color": d, ...h, ref: l, className: He("rt-Heading", s) }, u ? r : v.createElement(f, null, r));
});
lc.displayName = "Heading";
const _j = ["span", "div", "label", "p"], jj = ["1", "2", "3", "4", "5", "6", "7", "8", "9"], zj = { as: { type: "enum", values: _j, default: "span" }, ...Xn, size: { type: "enum", className: "rt-r-size", values: jj, responsive: !0 }, ...i2, ...n2, ...t2, ...l2, ...a2, ...ul, ...Ql }, ic = v.forwardRef((a, l) => {
  const { children: r, className: s, asChild: u, as: f = "span", color: d, ...h } = et(a, zj, wt);
  return v.createElement(il, { "data-accent-color": d, ...h, ref: l, className: He("rt-Text", s) }, u ? r : v.createElement(f, null, r));
});
ic.displayName = "Text";
function Uj(a) {
  switch (a) {
    case "tomato":
    case "red":
    case "ruby":
    case "crimson":
    case "pink":
    case "plum":
    case "purple":
    case "violet":
      return "mauve";
    case "iris":
    case "indigo":
    case "blue":
    case "sky":
    case "cyan":
      return "slate";
    case "teal":
    case "jade":
    case "mint":
    case "green":
      return "sage";
    case "grass":
    case "lime":
      return "olive";
    case "yellow":
    case "amber":
    case "orange":
    case "brown":
    case "gold":
    case "bronze":
      return "sand";
    case "gray":
      return "gray";
  }
}
const Bj = ["none", "small", "medium", "large", "full"], Os = { radius: { type: "enum", values: Bj, default: void 0 } }, an = { hasBackground: { default: !0 }, appearance: { default: "inherit" }, accentColor: { default: "indigo" }, grayColor: { default: "auto" }, panelBackground: { default: "translucent" }, radius: { default: "medium" }, scaling: { default: "100%" } }, Ki = () => {
}, Jh = v.createContext(void 0), Ds = v.forwardRef((a, l) => v.useContext(Jh) === void 0 ? v.createElement(uj, { delayDuration: 200 }, v.createElement(oD, { dir: "ltr" }, v.createElement(o2, { ...a, ref: l }))) : v.createElement(Cp, { ...a, ref: l }));
Ds.displayName = "Theme";
const o2 = v.forwardRef((a, l) => {
  const { appearance: r = an.appearance.default, accentColor: s = an.accentColor.default, grayColor: u = an.grayColor.default, panelBackground: f = an.panelBackground.default, radius: d = an.radius.default, scaling: h = an.scaling.default, hasBackground: g = an.hasBackground.default, ...b } = a, [y, p] = v.useState(r);
  v.useEffect(() => p(r), [r]);
  const [x, T] = v.useState(s);
  v.useEffect(() => T(s), [s]);
  const [w, A] = v.useState(u);
  v.useEffect(() => A(u), [u]);
  const [C, D] = v.useState(f);
  v.useEffect(() => D(f), [f]);
  const [O, M] = v.useState(d);
  v.useEffect(() => M(d), [d]);
  const [j, P] = v.useState(h);
  return v.useEffect(() => P(h), [h]), v.createElement(Cp, { ...b, ref: l, isRoot: !0, hasBackground: g, appearance: y, accentColor: x, grayColor: w, panelBackground: C, radius: O, scaling: j, onAppearanceChange: p, onAccentColorChange: T, onGrayColorChange: A, onPanelBackgroundChange: D, onRadiusChange: M, onScalingChange: P });
});
o2.displayName = "ThemeRoot";
const Cp = v.forwardRef((a, l) => {
  const r = v.useContext(Jh), { asChild: s, isRoot: u, hasBackground: f, appearance: d = r?.appearance ?? an.appearance.default, accentColor: h = r?.accentColor ?? an.accentColor.default, grayColor: g = r?.resolvedGrayColor ?? an.grayColor.default, panelBackground: b = r?.panelBackground ?? an.panelBackground.default, radius: y = r?.radius ?? an.radius.default, scaling: p = r?.scaling ?? an.scaling.default, onAppearanceChange: x = Ki, onAccentColorChange: T = Ki, onGrayColorChange: w = Ki, onPanelBackgroundChange: A = Ki, onRadiusChange: C = Ki, onScalingChange: D = Ki, ...O } = a, M = s ? il : "div", j = g === "auto" ? Uj(h) : g, P = a.appearance === "light" || a.appearance === "dark", K = f === void 0 ? u || P : f;
  return v.createElement(Jh.Provider, { value: v.useMemo(() => ({ appearance: d, accentColor: h, grayColor: g, resolvedGrayColor: j, panelBackground: b, radius: y, scaling: p, onAppearanceChange: x, onAccentColorChange: T, onGrayColorChange: w, onPanelBackgroundChange: A, onRadiusChange: C, onScalingChange: D }), [d, h, g, j, b, y, p, x, T, w, A, C, D]) }, v.createElement(M, { "data-is-root-theme": u ? "true" : "false", "data-accent-color": h, "data-gray-color": j, "data-has-background": K ? "true" : "false", "data-panel-background": b, "data-radius": y, "data-scaling": p, ref: l, ...O, className: He("radix-themes", { light: d === "light", dark: d === "dark" }, O.className) }));
});
Cp.displayName = "ThemeImpl";
const Il = (a) => {
  if (!v.isValidElement(a)) throw Error(`Expected a single React Element child, but got: ${v.Children.toArray(a).map((l) => typeof l == "object" && "type" in l && typeof l.type == "string" ? l.type : typeof l).join(", ")}`);
  return a;
}, u2 = (a) => v.createElement(vM, { ...a });
u2.displayName = "AlertDialog.Root";
const Lj = v.forwardRef(({ children: a, ...l }, r) => v.createElement(yM, { ...l, ref: r, asChild: !0 }, Il(a)));
Lj.displayName = "AlertDialog.Trigger";
const c2 = v.forwardRef(({ align: a, ...l }, r) => {
  const { align: s, ...u } = JE, { className: f } = et({ align: a }, { align: s }), { className: d, forceMount: h, container: g, ...b } = et(l, u);
  return v.createElement(bM, { container: g, forceMount: h }, v.createElement(Ds, { asChild: !0 }, v.createElement(SM, { className: "rt-BaseDialogOverlay rt-AlertDialogOverlay" }, v.createElement("div", { className: "rt-BaseDialogScroll rt-AlertDialogScroll" }, v.createElement("div", { className: `rt-BaseDialogScrollPadding rt-AlertDialogScrollPadding ${f}` }, v.createElement(CM, { ...b, ref: r, className: He("rt-BaseDialogContent", "rt-AlertDialogContent", d) }))))));
});
c2.displayName = "AlertDialog.Content";
const f2 = v.forwardRef((a, l) => v.createElement(AM, { asChild: !0 }, v.createElement(lc, { size: "5", mb: "3", trim: "start", ...a, asChild: !1, ref: l })));
f2.displayName = "AlertDialog.Title";
const d2 = v.forwardRef((a, l) => v.createElement(wM, { asChild: !0 }, v.createElement(ic, { as: "p", size: "3", ...a, asChild: !1, ref: l })));
d2.displayName = "AlertDialog.Description";
const h2 = v.forwardRef(({ children: a, ...l }, r) => v.createElement(RM, { ...l, ref: r, asChild: !0 }, Il(a)));
h2.displayName = "AlertDialog.Action";
const m2 = v.forwardRef(({ children: a, ...l }, r) => v.createElement(OM, { ...l, ref: r, asChild: !0 }, Il(a)));
m2.displayName = "AlertDialog.Cancel";
const Hj = ["1", "2", "3"], Vj = ["solid", "soft", "surface", "outline"], qj = { ...Xn, size: { type: "enum", className: "rt-r-size", values: Hj, default: "1", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: Vj, default: "soft" }, ...e2, ...Ql, ...Os }, Ts = v.forwardRef((a, l) => {
  const { asChild: r, className: s, color: u, radius: f, ...d } = et(a, qj, wt), h = r ? il : "span";
  return v.createElement(h, { "data-accent-color": u, "data-radius": f, ...d, ref: l, className: He("rt-reset", "rt-Badge", s) });
});
Ts.displayName = "Badge";
const p2 = il, Yj = ["div", "span"], Pj = ["none", "inline", "inline-block", "block", "contents"], kj = { as: { type: "enum", values: Yj, default: "div" }, ...Xn, display: { type: "enum", className: "rt-r-display", values: Pj, responsive: !0 } }, Bl = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], Cu = { p: { type: "enum | string", className: "rt-r-p", customProperties: ["--p"], values: Bl, responsive: !0 }, px: { type: "enum | string", className: "rt-r-px", customProperties: ["--pl", "--pr"], values: Bl, responsive: !0 }, py: { type: "enum | string", className: "rt-r-py", customProperties: ["--pt", "--pb"], values: Bl, responsive: !0 }, pt: { type: "enum | string", className: "rt-r-pt", customProperties: ["--pt"], values: Bl, responsive: !0 }, pr: { type: "enum | string", className: "rt-r-pr", customProperties: ["--pr"], values: Bl, responsive: !0 }, pb: { type: "enum | string", className: "rt-r-pb", customProperties: ["--pb"], values: Bl, responsive: !0 }, pl: { type: "enum | string", className: "rt-r-pl", customProperties: ["--pl"], values: Bl, responsive: !0 } }, vh = ["visible", "hidden", "clip", "scroll", "auto"], Gj = ["static", "relative", "absolute", "fixed", "sticky"], os = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "-1", "-2", "-3", "-4", "-5", "-6", "-7", "-8", "-9"], Xj = ["0", "1"], Kj = ["0", "1"], Zj = ["start", "center", "end", "baseline", "stretch"], $j = ["start", "center", "end", "baseline", "stretch"], g2 = { ...Cu, ...Pl, ...Ep, position: { type: "enum", className: "rt-r-position", values: Gj, responsive: !0 }, inset: { type: "enum | string", className: "rt-r-inset", customProperties: ["--inset"], values: os, responsive: !0 }, top: { type: "enum | string", className: "rt-r-top", customProperties: ["--top"], values: os, responsive: !0 }, right: { type: "enum | string", className: "rt-r-right", customProperties: ["--right"], values: os, responsive: !0 }, bottom: { type: "enum | string", className: "rt-r-bottom", customProperties: ["--bottom"], values: os, responsive: !0 }, left: { type: "enum | string", className: "rt-r-left", customProperties: ["--left"], values: os, responsive: !0 }, overflow: { type: "enum", className: "rt-r-overflow", values: vh, responsive: !0 }, overflowX: { type: "enum", className: "rt-r-ox", values: vh, responsive: !0 }, overflowY: { type: "enum", className: "rt-r-oy", values: vh, responsive: !0 }, flexBasis: { type: "string", className: "rt-r-fb", customProperties: ["--flex-basis"], responsive: !0 }, flexShrink: { type: "enum | string", className: "rt-r-fs", customProperties: ["--flex-shrink"], values: Xj, responsive: !0 }, flexGrow: { type: "enum | string", className: "rt-r-fg", customProperties: ["--flex-grow"], values: Kj, responsive: !0 }, gridArea: { type: "string", className: "rt-r-ga", customProperties: ["--grid-area"], responsive: !0 }, gridColumn: { type: "string", className: "rt-r-gc", customProperties: ["--grid-column"], responsive: !0 }, gridColumnStart: { type: "string", className: "rt-r-gcs", customProperties: ["--grid-column-start"], responsive: !0 }, gridColumnEnd: { type: "string", className: "rt-r-gce", customProperties: ["--grid-column-end"], responsive: !0 }, gridRow: { type: "string", className: "rt-r-gr", customProperties: ["--grid-row"], responsive: !0 }, gridRowStart: { type: "string", className: "rt-r-grs", customProperties: ["--grid-row-start"], responsive: !0 }, gridRowEnd: { type: "string", className: "rt-r-gre", customProperties: ["--grid-row-end"], responsive: !0 }, alignSelf: { type: "enum", className: "rt-r-as", values: Zj, responsive: !0 }, justifySelf: { type: "enum", className: "rt-r-js", values: $j, responsive: !0 } }, v2 = v.forwardRef((a, l) => {
  const { className: r, asChild: s, as: u = "div", ...f } = et(a, kj, g2, wt);
  return v.createElement(s ? p2 : u, { ...f, ref: l, className: He("rt-Box", r) });
});
v2.displayName = "Box";
const Fj = ["1", "2", "3", "4"], Qj = ["classic", "solid", "soft", "surface", "outline", "ghost"], Ab = { ...Xn, size: { type: "enum", className: "rt-r-size", values: Fj, default: "2", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: Qj, default: "solid" }, ...e2, ...Ql, ...Os, loading: { type: "boolean", className: "rt-loading", default: !1 } }, yh = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"], Ij = { gap: { type: "enum | string", className: "rt-r-gap", customProperties: ["--gap"], values: yh, responsive: !0 }, gapX: { type: "enum | string", className: "rt-r-cg", customProperties: ["--column-gap"], values: yh, responsive: !0 }, gapY: { type: "enum | string", className: "rt-r-rg", customProperties: ["--row-gap"], values: yh, responsive: !0 } }, Jj = ["div", "span"], Wj = ["none", "inline-flex", "flex"], e4 = ["row", "column", "row-reverse", "column-reverse"], t4 = ["start", "center", "end", "baseline", "stretch"], n4 = ["start", "center", "end", "between"], a4 = ["nowrap", "wrap", "wrap-reverse"], y2 = { as: { type: "enum", values: Jj, default: "div" }, ...Xn, display: { type: "enum", className: "rt-r-display", values: Wj, responsive: !0 }, direction: { type: "enum", className: "rt-r-fd", values: e4, responsive: !0 }, align: { type: "enum", className: "rt-r-ai", values: t4, responsive: !0 }, justify: { type: "enum", className: "rt-r-jc", values: n4, parseValue: l4, responsive: !0 }, wrap: { type: "enum", className: "rt-r-fw", values: a4, responsive: !0 }, ...Ij };
function l4(a) {
  return a === "between" ? "space-between" : a;
}
const lr = v.forwardRef((a, l) => {
  const { className: r, asChild: s, as: u = "div", ...f } = et(a, y2, g2, wt);
  return v.createElement(s ? p2 : u, { ...f, ref: l, className: He("rt-Flex", r) });
});
lr.displayName = "Flex";
const i4 = ["1", "2", "3"], r4 = { size: { type: "enum", className: "rt-r-size", values: i4, default: "2", responsive: !0 }, loading: { type: "boolean", default: !0 } }, b2 = v.forwardRef((a, l) => {
  const { className: r, children: s, loading: u, ...f } = et(a, r4, wt);
  if (!u) return s;
  const d = v.createElement("span", { ...f, ref: l, className: He("rt-Spinner", r) }, v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }), v.createElement("span", { className: "rt-SpinnerLeaf" }));
  return s === void 0 ? d : v.createElement(lr, { asChild: !0, position: "relative", align: "center", justify: "center" }, v.createElement("span", null, v.createElement("span", { "aria-hidden": !0, style: { display: "contents", visibility: "hidden" }, inert: void 0 }, s), v.createElement(lr, { asChild: !0, align: "center", justify: "center", position: "absolute", inset: "0" }, v.createElement("span", null, d))));
});
b2.displayName = "Spinner";
const S2 = kO;
function s4(a, l) {
  if (a !== void 0) return typeof a == "string" ? l(a) : Object.fromEntries(Object.entries(a).map(([r, s]) => [r, l(s)]));
}
function o4(a) {
  switch (a) {
    case "1":
      return "1";
    case "2":
    case "3":
      return "2";
    case "4":
      return "3";
  }
}
const Ap = v.forwardRef((a, l) => {
  const { size: r = Ab.size.default } = a, { className: s, children: u, asChild: f, color: d, radius: h, disabled: g = a.loading, ...b } = et(a, Ab, wt), y = f ? il : "button";
  return v.createElement(y, { "data-disabled": g || void 0, "data-accent-color": d, "data-radius": h, ...b, ref: l, className: He("rt-reset", "rt-BaseButton", s), disabled: g }, a.loading ? v.createElement(v.Fragment, null, v.createElement("span", { style: { display: "contents", visibility: "hidden" }, "aria-hidden": !0 }, u), v.createElement(S2, null, u), v.createElement(lr, { asChild: !0, align: "center", justify: "center", position: "absolute", inset: "0" }, v.createElement("span", null, v.createElement(b2, { size: s4(r, o4) })))) : u);
});
Ap.displayName = "BaseButton";
const Le = v.forwardRef(({ className: a, ...l }, r) => v.createElement(Ap, { ...l, ref: r, className: He("rt-Button", a) }));
Le.displayName = "Button";
const u4 = ["1", "2", "3", "4", "5"], c4 = ["surface", "classic", "ghost"], f4 = { ...Xn, size: { type: "enum", className: "rt-r-size", values: u4, default: "1", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: c4, default: "surface" } }, x2 = v.forwardRef((a, l) => {
  const { asChild: r, className: s, ...u } = et(a, f4, wt), f = r ? il : "div";
  return v.createElement(f, { ref: l, ...u, className: He("rt-reset", "rt-BaseCard", "rt-Card", s) });
});
x2.displayName = "Card";
const E2 = (a) => v.createElement(Gx, { ...a, modal: !0 });
E2.displayName = "Dialog.Root";
const d4 = v.forwardRef(({ children: a, ...l }, r) => v.createElement(Xx, { ...l, ref: r, asChild: !0 }, Il(a)));
d4.displayName = "Dialog.Trigger";
const T2 = v.forwardRef(({ align: a, ...l }, r) => {
  const { align: s, ...u } = JE, { className: f } = et({ align: a }, { align: s }), { className: d, forceMount: h, container: g, ...b } = et(l, u);
  return v.createElement($x, { container: g, forceMount: h }, v.createElement(Ds, { asChild: !0 }, v.createElement(Fx, { className: "rt-BaseDialogOverlay rt-DialogOverlay" }, v.createElement("div", { className: "rt-BaseDialogScroll rt-DialogScroll" }, v.createElement("div", { className: `rt-BaseDialogScrollPadding rt-DialogScrollPadding ${f}` }, v.createElement(Qx, { ...b, ref: r, className: He("rt-BaseDialogContent", "rt-DialogContent", d) }))))));
});
T2.displayName = "Dialog.Content";
const C2 = v.forwardRef((a, l) => v.createElement(Jx, { asChild: !0 }, v.createElement(lc, { size: "5", mb: "3", trim: "start", ...a, asChild: !1, ref: l })));
C2.displayName = "Dialog.Title";
const A2 = v.forwardRef((a, l) => v.createElement(Wx, { asChild: !0 }, v.createElement(ic, { as: "p", size: "3", ...a, asChild: !1, ref: l })));
A2.displayName = "Dialog.Description";
const h4 = v.forwardRef(({ children: a, ...l }, r) => v.createElement(ep, { ...l, ref: r, asChild: !0 }, Il(a)));
h4.displayName = "Dialog.Close";
const We = v.forwardRef(({ className: a, ...l }, r) => v.createElement(Ap, { ...l, ref: r, className: He("rt-IconButton", a) }));
We.displayName = "IconButton";
const m4 = ["1", "2", "3", "4", "5", "6", "7", "8", "9"], p4 = ["classic", "soft"], g4 = { ...Xn, size: { type: "enum", className: "rt-r-size", values: m4, responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: p4, default: "classic" } }, rc = v.forwardRef((a, l) => {
  const { asChild: r, className: s, ...u } = et(a, g4, wt), f = r ? il : "kbd";
  return v.createElement(f, { ...u, ref: l, className: He("rt-reset", "rt-Kbd", s) });
});
rc.displayName = "Kbd";
const v4 = ["1", "2", "3", "4"], y4 = { ...Xn, size: { type: "enum", className: "rt-r-size", values: v4, default: "2", responsive: !0 }, width: Pl.width, minWidth: Pl.minWidth, maxWidth: { ...Pl.maxWidth, default: "480px" }, ...Ep }, Wh = (a) => v.createElement(o3, { ...a });
Wh.displayName = "Popover.Root";
const em = v.forwardRef(({ children: a, ...l }, r) => v.createElement(d3, { ...l, ref: r, asChild: !0 }, Il(a)));
em.displayName = "Popover.Trigger";
const tm = v.forwardRef((a, l) => {
  const { className: r, forceMount: s, container: u, ...f } = et(a, y4);
  return v.createElement(p3, { container: u, forceMount: s }, v.createElement(Ds, { asChild: !0 }, v.createElement(g3, { align: "start", sideOffset: 8, collisionPadding: 10, ...f, ref: l, className: He("rt-PopperContent", "rt-PopoverContent", r) })));
});
tm.displayName = "Popover.Content";
const w2 = v.forwardRef(({ children: a, ...l }, r) => v.createElement(x3, { ...l, ref: r, asChild: !0 }, Il(a)));
w2.displayName = "Popover.Close";
const nm = v.forwardRef(({ children: a, ...l }, r) => v.createElement(c3, { ...l, ref: r }));
nm.displayName = "Popover.Anchor";
const b4 = ["horizontal", "vertical"], S4 = ["1", "2", "3", "4"], x4 = { orientation: { type: "enum", className: "rt-r-orientation", values: b4, default: "horizontal", responsive: !0 }, size: { type: "enum", className: "rt-r-size", values: S4, default: "1", responsive: !0 }, color: { ...ul.color, default: "gray" }, decorative: { type: "boolean", default: !0 } }, R2 = v.forwardRef((a, l) => {
  const { className: r, color: s, decorative: u, ...f } = et(a, x4, wt);
  return v.createElement("span", { "data-accent-color": s, role: u ? void 0 : "separator", ...f, ref: l, className: He("rt-Separator", r) });
});
R2.displayName = "Separator";
const E4 = ["1", "2", "3"], T4 = ["classic", "surface", "soft"], C4 = { size: { type: "enum", className: "rt-r-size", values: E4, default: "2", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: T4, default: "surface" }, ...ul, ...Ql, ...Os }, N2 = v.forwardRef((a, l) => {
  const { className: r, color: s, radius: u, tabIndex: f, ...d } = et(a, C4, wt);
  return v.createElement(R3, { "data-accent-color": s, "data-radius": u, ref: l, ...d, asChild: !1, className: He("rt-SliderRoot", r) }, v.createElement(M3, { className: "rt-SliderTrack" }, v.createElement(_3, { className: He("rt-SliderRange", { "rt-high-contrast": a.highContrast }), "data-inverted": d.inverted ? "" : void 0 })), (d.value ?? d.defaultValue ?? []).map((h, g) => v.createElement(L3, { key: g, className: "rt-SliderThumb", ...f !== void 0 ? { tabIndex: f } : void 0 })));
});
N2.displayName = "Slider";
const A4 = ["1", "2", "3"], w4 = ["classic", "surface", "soft"], R4 = { size: { type: "enum", className: "rt-r-size", values: A4, default: "2", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: w4, default: "surface" }, ...ul, ...Ql, ...Os }, O2 = v.forwardRef((a, l) => {
  const { className: r, color: s, radius: u, ...f } = et(a, R4, wt);
  return v.createElement(G3, { "data-accent-color": s, "data-radius": u, ...f, asChild: !1, ref: l, className: He("rt-reset", "rt-SwitchRoot", r) }, v.createElement(K3, { className: He("rt-SwitchThumb", { "rt-high-contrast": a.highContrast }) }));
});
O2.displayName = "Switch";
const N4 = ["1", "2"], O4 = ["nowrap", "wrap", "wrap-reverse"], D4 = ["start", "center", "end"], M4 = { size: { type: "enum", className: "rt-r-size", values: N4, default: "2", responsive: !0 }, wrap: { type: "enum", className: "rt-r-fw", values: O4, responsive: !0 }, justify: { type: "enum", className: "rt-r-jc", values: D4, responsive: !0 }, ...ul, ...Ql }, D2 = v.forwardRef((a, l) => {
  const { className: r, ...s } = et(a, wt);
  return v.createElement(J3, { ...s, ref: l, className: He("rt-TabsRoot", r) });
});
D2.displayName = "Tabs.Root";
const M2 = v.forwardRef((a, l) => {
  const { className: r, color: s, ...u } = et(a, M4, wt);
  return v.createElement(ej, { "data-accent-color": s, ...u, asChild: !1, ref: l, className: He("rt-BaseTabList", "rt-TabsList", r) });
});
M2.displayName = "Tabs.List";
const am = v.forwardRef((a, l) => {
  const { className: r, children: s, ...u } = a;
  return v.createElement(nj, { ...u, asChild: !1, ref: l, className: He("rt-reset", "rt-BaseTabListTrigger", "rt-TabsTrigger", r) }, v.createElement("span", { className: "rt-BaseTabListTriggerInner rt-TabsTriggerInner" }, s), v.createElement("span", { className: "rt-BaseTabListTriggerInnerHidden rt-TabsTriggerInnerHidden" }, s));
});
am.displayName = "Tabs.Trigger";
const lm = v.forwardRef((a, l) => {
  const { className: r, ...s } = et(a, wt);
  return v.createElement(lj, { ...s, ref: l, className: He("rt-TabsContent", r) });
});
lm.displayName = "Tabs.Content";
const _4 = ["1", "2", "3"], j4 = ["classic", "surface", "soft"], z4 = { size: { type: "enum", className: "rt-r-size", values: _4, default: "2", responsive: !0 }, variant: { type: "enum", className: "rt-variant", values: j4, default: "surface" }, ...ul, ...Os }, U4 = ["left", "right"], B4 = { side: { type: "enum", values: U4 }, ...ul, gap: y2.gap, px: Cu.px, pl: Cu.pl, pr: Cu.pr }, _2 = v.forwardRef((a, l) => {
  const r = v.useRef(null), { children: s, className: u, color: f, radius: d, style: h, ...g } = et(a, z4, wt);
  return v.createElement("div", { "data-accent-color": f, "data-radius": d, style: h, className: He("rt-TextFieldRoot", u), onPointerDown: (b) => {
    const y = b.target;
    if (y.closest("input, button, a")) return;
    const p = r.current;
    if (!p) return;
    const x = y.closest(`
            .rt-TextFieldSlot[data-side='right'],
            .rt-TextFieldSlot:not([data-side='right']) ~ .rt-TextFieldSlot:not([data-side='left'])
          `) ? p.value.length : 0;
    requestAnimationFrame(() => {
      try {
        p.setSelectionRange(x, x);
      } catch {
      }
      p.focus();
    });
  } }, v.createElement("input", { spellCheck: "false", ...g, ref: km(r, l), className: "rt-reset rt-TextFieldInput" }), s);
});
_2.displayName = "TextField.Root";
const L4 = v.forwardRef((a, l) => {
  const { className: r, color: s, side: u, ...f } = et(a, B4);
  return v.createElement("div", { "data-accent-color": s, "data-side": u, ...f, ref: l, className: He("rt-TextFieldSlot", r) });
});
L4.displayName = "TextField.Slot";
function j2() {
  return /* @__PURE__ */ S.jsxs("svg", { className: "symbiosim-mark", viewBox: "0 0 48 48", fill: "none", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ S.jsx("path", { d: "M26 5c-6-3-13-1-16 4S7 20 12 24l13 8c4 3 10 1 12-2", stroke: "currentColor", strokeWidth: "6", strokeLinecap: "round" }),
    /* @__PURE__ */ S.jsx("path", { d: "M22 43c6 3 13 1 16-4s3-11-2-15l-13-8c-4-3-10-1-12 2", stroke: "var(--mark-highlight)", strokeWidth: "6", strokeLinecap: "round" }),
    /* @__PURE__ */ S.jsx("circle", { cx: "36", cy: "10", r: "4.5", fill: "var(--mark-highlight)" }),
    /* @__PURE__ */ S.jsx("circle", { cx: "12", cy: "38", r: "4.5", fill: "currentColor" })
  ] });
}
const Xl = 30;
function wb(a) {
  const l = a === "motion" ? "s53-motion" : "playback", r = (u) => document.getElementById(`${l}-${u}`), s = Array.from(document.querySelectorAll(`[data-${a}-speed]`));
  return {
    mode: a,
    speeds: s,
    progress: r("progress"),
    time: r("time"),
    status: r("status"),
    select: document.getElementById(a === "motion" ? "s53-motion-select" : "recording-select"),
    rewind: r("rewind"),
    toggle: r("toggle"),
    stop: r("stop")
  };
}
function H4(a) {
  const { progress: l, status: r, time: s, select: u, speeds: f, toggle: d, rewind: h, stop: g, mode: b } = a, y = Number(l.value), p = Number(l.max), x = r.textContent.split(`
`), T = (b === "playback" ? x[1] : x[0].match(/ · (.+)$/)?.[1]) || u.value, w = x[1]?.match(/第 (\d+) 帧 \/ 共 (\d+) 帧/), A = f.findIndex((D) => D.classList.contains("is-active")), C = f[(A + 1) % f.length];
  return {
    source: a,
    mode: b,
    filename: T,
    position: y,
    duration: p,
    time: s.textContent,
    frame: w ? Number(w[1]) : Math.round(y * Xl),
    total: w ? Number(w[2]) : Math.round(p * Xl),
    playing: d.getAttribute("aria-label")?.startsWith("暂停") ?? !1,
    speed: f[A]?.textContent ?? "1×",
    nextSpeed: C,
    canSeek: !l.disabled && p > 0,
    canToggle: !d.disabled,
    canRewind: !h.disabled,
    canStop: !g.disabled,
    canSpeed: !C.disabled
  };
}
function V4() {
  const [a, l] = v.useState(null);
  return v.useEffect(() => {
    const r = wb("motion"), s = wb("playback"), u = document.getElementById("playback-exit");
    let f = null, d = 0;
    const h = () => {
      d = 0;
      let y = !u.disabled || !s.progress.disabled ? s : r.progress.disabled ? null : r;
      if (!y && f) {
        const x = f.source.status.textContent;
        (f.mode === "playback" ? /^(正在播放|已暂停)\n/.test(x) : x.includes(" · ")) && (y = f.source);
      }
      const p = y && H4(y);
      p && f && Object.keys(p).every((x) => p[x] === f[x]) || !p && !f || (f = p, l(p));
    }, g = () => {
      d || (d = requestAnimationFrame(h));
    }, b = new MutationObserver(g);
    for (const y of [r, s]) {
      const { progress: p, select: x, status: T, time: w, toggle: A, rewind: C, stop: D, speeds: O } = y;
      for (const M of [p, x, T, w, A, C, D, ...O])
        b.observe(M, { childList: !0, attributeFilter: ["disabled", "aria-label", "class", "max", "title"] });
      x.addEventListener("change", g), p.addEventListener("input", g);
    }
    return b.observe(u, { attributeFilter: ["disabled"] }), window.addEventListener("embodiedar:controls", g), h(), () => {
      cancelAnimationFrame(d), b.disconnect(), window.removeEventListener("embodiedar:controls", g);
      for (const { select: y, progress: p } of [r, s])
        y.removeEventListener("change", g), p.removeEventListener("input", g);
    };
  }, []), a;
}
function Hu(a, l) {
  const { progress: r } = a.source;
  if (r.disabled || !Number.isFinite(l)) return;
  r.dispatchEvent(new Event("embodiedar:seek-start"));
  const s = Math.max(0, Math.min(l, Number(r.max)));
  r.value = String(s), Number(r.value) < s && (r.value = String(s * (1 + 1e-14))), r.dispatchEvent(new Event("input", { bubbles: !0 })), r.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function im(a, l) {
  const r = Number(a.source.progress.value) * Xl, s = Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r;
  Hu(a, (s + l) / Xl);
}
function Au(a) {
  const l = Math.round(a * 10);
  return `${Math.floor(l / 600)}:${(l % 600 / 10).toFixed(1).padStart(4, "0")}`;
}
const wp = ["待复核", "高度偏差", "接触异常", "姿态抖动", "接触检查"];
function q4(a) {
  try {
    const l = JSON.parse(localStorage.getItem(a) ?? "[]");
    return Array.isArray(l) ? l.filter((r) => r && Number.isFinite(r.seconds) && r.seconds >= 0 && Number.isInteger(r.frame) && wp.includes(r.tag) && typeof r.note == "string") : [];
  } catch {
    return [];
  }
}
function Y4(a) {
  const l = a?.filename ? `symbiosim:marks:${a.mode}:${a.filename}` : "", [r, s] = v.useState(/* @__PURE__ */ new Map()), [u, f] = v.useState(!1), d = v.useMemo(() => r.get(l) ?? (l ? q4(l) : []), [l, r]), h = (b) => {
    s(new Map(r).set(l, b));
    try {
      localStorage.setItem(l, JSON.stringify(b)), f(!1);
    } catch {
      f(!0);
    }
  };
  return { marks: d, add: () => {
    if (!l || !a?.canSeek || a.source.progress.disabled) return;
    const b = Number(a.source.progress.value);
    if (d.some((p) => p.seconds === b)) return;
    const y = { seconds: b, frame: a.frame, tag: wp[0], note: "" };
    h([...d, y].sort((p, x) => p.seconds - x.seconds));
  }, save: h, unsaved: u };
}
function P4(a, l, r) {
  const s = {
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    scene: l,
    track: { mode: a.mode, filename: a.filename, durationSeconds: a.duration, fps: Xl },
    marks: r
  }, u = document.createElement("a");
  u.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: "application/json" })), u.download = `${a.filename}.marks.json`, u.click(), setTimeout(() => URL.revokeObjectURL(u.href), 1e3);
}
function k4({ track: a, scene: l, marks: r, save: s, unsaved: u }) {
  const f = (d, h) => s(r.map((g) => g === d ? { ...g, ...h } : g));
  return /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
    /* @__PURE__ */ S.jsxs("header", { children: [
      /* @__PURE__ */ S.jsxs("h2", { children: [
        /* @__PURE__ */ S.jsx(cO, {}),
        "评测标记 ",
        /* @__PURE__ */ S.jsx(Ts, { children: r.length })
      ] }),
      /* @__PURE__ */ S.jsx(w2, { children: /* @__PURE__ */ S.jsx(We, { variant: "ghost", color: "gray", className: "tool", "aria-label": "关闭评测标记", children: /* @__PURE__ */ S.jsx(Ym, {}) }) })
    ] }),
    /* @__PURE__ */ S.jsx("p", { className: "evaluation-file", title: a.filename, children: a.filename }),
    /* @__PURE__ */ S.jsx("ol", { children: r.map((d) => {
      const h = Au(d.seconds);
      return /* @__PURE__ */ S.jsxs("li", { children: [
        /* @__PURE__ */ S.jsxs("div", { children: [
          /* @__PURE__ */ S.jsxs(
            Le,
            {
              variant: "ghost",
              className: "jump",
              "aria-label": `跳转到 ${h}`,
              disabled: !a.canSeek,
              onClick: () => Hu(a, d.seconds),
              children: [
                /* @__PURE__ */ S.jsx(xO, {}),
                h
              ]
            }
          ),
          /* @__PURE__ */ S.jsx("select", { "aria-label": `${h} 标签`, value: d.tag, onChange: (g) => f(d, { tag: g.target.value }), children: wp.map((g) => /* @__PURE__ */ S.jsx("option", { children: g }, g)) }),
          /* @__PURE__ */ S.jsx(We, { variant: "ghost", color: "gray", className: "tool remove", "aria-label": `删除标记 ${h}`, onClick: () => s(r.filter((g) => g !== d)), children: /* @__PURE__ */ S.jsx(Vm, {}) })
        ] }),
        /* @__PURE__ */ S.jsx(
          _2,
          {
            size: "2",
            "aria-label": `${h} 备注`,
            maxLength: 160,
            placeholder: "添加备注…",
            value: d.note,
            onChange: (g) => f(d, { note: g.target.value })
          }
        )
      ] }, d.seconds);
    }) }),
    !r.length && /* @__PURE__ */ S.jsxs("p", { className: "marks-empty", children: [
      "按 ",
      /* @__PURE__ */ S.jsx(rc, { size: "1", children: "M" }),
      " 标记当前时刻"
    ] }),
    /* @__PURE__ */ S.jsxs("footer", { children: [
      /* @__PURE__ */ S.jsx("span", { children: u ? "本地保存失败，请导出" : "保存在此浏览器" }),
      /* @__PURE__ */ S.jsxs(Le, { disabled: !r.length, onClick: () => P4(a, l, r), children: [
        /* @__PURE__ */ S.jsx(pO, {}),
        "导出 JSON"
      ] })
    ] })
  ] });
}
function G4({ track: a }) {
  const { source: l, canSeek: r, playing: s } = a, u = s ? "暂停" : "播放";
  return /* @__PURE__ */ S.jsxs("div", { className: "transport", role: "group", "aria-label": "时间轴控制", children: [
    /* @__PURE__ */ S.jsx(
      We,
      {
        variant: "ghost",
        className: "tool",
        "aria-label": "回到开头",
        title: "回到开头",
        disabled: !a.canRewind,
        onClick: () => l.rewind.click(),
        children: /* @__PURE__ */ S.jsx(Hm, {})
      }
    ),
    /* @__PURE__ */ S.jsx(
      We,
      {
        variant: "ghost",
        className: "tool",
        "aria-label": "-1 帧",
        title: "后退 1 帧 (←)",
        disabled: !r,
        onClick: () => im(a, -1),
        children: /* @__PURE__ */ S.jsx(RO, {})
      }
    ),
    /* @__PURE__ */ S.jsx(
      We,
      {
        radius: "full",
        className: "transport-play",
        "aria-label": u,
        title: `${u} (Space)`,
        disabled: !a.canToggle,
        onClick: () => l.toggle.click(),
        children: s ? /* @__PURE__ */ S.jsx(Lm, {}) : /* @__PURE__ */ S.jsx(Mu, {})
      }
    ),
    /* @__PURE__ */ S.jsx(
      We,
      {
        variant: "ghost",
        className: "tool",
        "aria-label": "+1 帧",
        title: "前进 1 帧 (→)",
        disabled: !r,
        onClick: () => im(a, 1),
        children: /* @__PURE__ */ S.jsx(NO, {})
      }
    ),
    /* @__PURE__ */ S.jsx(
      We,
      {
        variant: "ghost",
        className: "tool",
        "aria-label": "停止",
        title: "停止",
        disabled: !a.canStop,
        onClick: () => l.stop.click(),
        children: /* @__PURE__ */ S.jsx(wO, {})
      }
    ),
    /* @__PURE__ */ S.jsx(
      Le,
      {
        variant: "soft",
        className: "cycle-speed",
        title: "切换倍速",
        "aria-label": "切换倍速",
        disabled: !a.canSpeed,
        onClick: () => a.nextSpeed.click(),
        children: a.speed
      }
    ),
    /* @__PURE__ */ S.jsxs("div", { className: "time-display", children: [
      /* @__PURE__ */ S.jsx("strong", { children: a.time }),
      /* @__PURE__ */ S.jsxs("span", { children: [
        "第 ",
        a.frame,
        " / ",
        a.total,
        " 帧"
      ] })
    ] })
  ] });
}
function X4(a) {
  const l = 10 ** Math.floor(Math.log10(a / 6)), r = [1, 2, 5, 10].map((u) => u * l).find((u) => a / u <= 8), s = [];
  for (let u = 0; u * r < a - r * 0.65; u++) s.push(u * r);
  return [...s, a];
}
function K4({ track: a, marks: l }) {
  const { canSeek: r, duration: s, source: u } = a, f = v.useRef(null), [d, h] = v.useState(null), g = d ?? a.position, b = (T) => `${100 * Math.min(T / (s || 1), 1)}%`;
  function y(T) {
    if (f.current !== T.pointerId) return;
    const { left: w, width: A } = T.currentTarget.getBoundingClientRect(), C = s * Math.max(0, Math.min(1, (T.clientX - w) / A));
    u.progress.value = String(C), u.progress.dispatchEvent(new Event("input", { bubbles: !0 })), h(C);
  }
  function p(T) {
    !r || u.progress.disabled || T.button !== 0 || !T.isPrimary || (T.currentTarget.setPointerCapture(T.pointerId), f.current = T.pointerId, u.progress.dispatchEvent(new Event("embodiedar:seek-start")), y(T));
  }
  function x(T) {
    f.current === T.pointerId && (f.current = null, h(null), u.progress.dispatchEvent(new Event("change", { bubbles: !0 })));
  }
  return /* @__PURE__ */ S.jsxs("div", { className: "scrubber", children: [
    /* @__PURE__ */ S.jsx("div", { className: "ruler", "aria-hidden": "true", children: s > 0 && X4(s).map((T) => /* @__PURE__ */ S.jsx("span", { style: { left: b(T) }, children: Au(T) }, T)) }),
    /* @__PURE__ */ S.jsx(
      "div",
      {
        className: "seek-rail",
        role: "slider",
        "aria-label": "时间轴位置",
        "aria-valuenow": g,
        "aria-valuetext": Au(g),
        "aria-valuemin": 0,
        "aria-valuemax": s,
        "aria-disabled": !r,
        tabIndex: r ? 0 : -1,
        onPointerDown: p,
        onPointerMove: y,
        onPointerUp: x,
        onPointerCancel: x,
        onLostPointerCapture: x,
        onKeyDown: (T) => {
          if (!r) return;
          const w = { Home: 0, End: s, ArrowUp: g + 1 / Xl, ArrowDown: g - 1 / Xl };
          T.key in w && (T.preventDefault(), Hu(a, w[T.key]));
        },
        children: /* @__PURE__ */ S.jsx("div", { className: "rail-fill", style: { width: b(g) }, children: /* @__PURE__ */ S.jsx("i", {}) })
      }
    ),
    l.map((T) => {
      const w = `${T.tag} · ${Au(T.seconds)}`;
      return /* @__PURE__ */ S.jsx(
        We,
        {
          variant: "ghost",
          className: "mark-pin",
          style: { left: b(T.seconds) },
          "aria-label": `跳转到标记 ${w}`,
          title: w,
          disabled: !r,
          onClick: () => Hu(a, T.seconds)
        },
        T.seconds
      );
    })
  ] });
}
let Vt = {
  camera: "free-view",
  disabledCameras: ["free-view", "robot-view", "smpl-view"],
  scene: "",
  tcp: "",
  udp: "",
  status: "正在初始化",
  health: "status-idle",
  updated: "",
  history: [],
  logs: [],
  toast: null
};
const rm = /* @__PURE__ */ new Set();
function z2(a) {
  return rm.add(a), () => {
    rm.delete(a);
  };
}
function Z4() {
  return v.useSyncExternalStore(z2, () => Vt);
}
function $4() {
  return v.useSyncExternalStore(z2, () => Vt.updated);
}
function nn(a) {
  Vt = { ...Vt, ...a }, rm.forEach((l) => l());
}
let F4 = 0;
const sm = new Intl.DateTimeFormat("zh-CN", { timeStyle: "medium", hour12: !1 });
function us(a, l = !1, r = !1) {
  const s = { id: ++F4, time: sm.format(), message: a, level: l ? "error" : "info" };
  nn({ logs: [s, ...Vt.logs].slice(0, 80), ...r && { toast: s } });
}
function Q4() {
  const a = (C) => document.getElementById(C), l = a("system-status"), r = a("system-status-dot"), s = a("renderer-error"), u = a("device-status"), f = a("scene-select"), d = a("scene-message");
  let h = "";
  const g = () => {
    const C = d.textContent;
    C.startsWith("已加载：") && (h = C.slice(4));
    const D = h || (d.classList.contains("is-error") ? "" : f.value);
    D !== Vt.scene && nn({ scene: D });
  }, b = new MutationObserver(g);
  b.observe(f, { childList: !0, attributeFilter: ["title"] }), b.observe(d, { childList: !0 }), f.addEventListener("change", g);
  let y = 0;
  const p = new MutationObserver(() => {
    y = Date.now();
    const C = l.textContent, D = Array.from(r.classList).find((P) => P !== "status-dot") ?? "status-idle", O = u.textContent, M = O.match(/^VR：(?!未知)(.+)/m)?.[1] ?? "", j = O.match(/^mocap：(?!未知)(.+)/m)?.[1] ?? O.match(/^设备：(?!未知)(.+)/m)?.[1] ?? "";
    (M !== Vt.tcp || j !== Vt.udp) && nn({ tcp: M, udp: j }), !(C === Vt.status && D === Vt.health) && (nn({ status: C, health: D, updated: sm.format(y) }), us("设备 · " + C, D === "status-error"));
  });
  p.observe(l, { childList: !0 }), p.observe(r, { attributeFilter: ["class"] }), p.observe(u, { childList: !0 }), new MutationObserver(() => {
    s.hidden || (nn({ status: "三维视图不可用", health: "status-error" }), us(s.textContent, !0, !0));
  }).observe(s, { attributeFilter: ["hidden"] });
  for (const C of ["scene-message", "s53-motion-message", "recording-playback-message", "status"]) {
    const D = a(C);
    let O = "";
    new MutationObserver(() => {
      const M = D.textContent.trim(), j = C === "status" && M.startsWith("状态获取失败");
      M === O && (!j || Vt.status === "状态获取失败") || (O = M, M && (j && nn({ status: "状态获取失败", health: "status-error", tcp: "", udp: "" }), us(M, j || D.classList.contains("is-error") || /^(操作失败|当前无法)/.test(M), !0)));
    }).observe(D, { childList: !0 });
  }
  for (const [C, D] of Object.entries({
    "s53-motion-status": "S53",
    "playback-status": "回放",
    "recording-status": "录制",
    "error-message": "设备"
  })) {
    const O = a(C);
    let M = O.textContent;
    new MutationObserver(() => {
      const j = O.textContent.split(`
`, 1)[0];
      if (j === M || (M = j, !j || j === "-")) return;
      const P = C === "error-message" || j.startsWith("录制错误");
      us(D + " · " + j, P, P);
    }).observe(O, { childList: !0 });
  }
  const x = document.querySelector(".camera-controls");
  new MutationObserver(() => {
    const C = x.querySelector("[aria-pressed=true]"), D = Array.from(x.querySelectorAll("button:disabled"), (O) => O.id);
    D.join() !== Vt.disabledCameras.join() && nn({ disabledCameras: D }), C && C.id !== Vt.camera && (nn({ camera: C.id }), us(C.textContent + "视角"));
  }).observe(x, { subtree: !0, attributeFilter: ["aria-pressed", "disabled"] });
  let T = performance.now(), w = 0;
  function A(C) {
    if (w++, C - T >= 1e3) {
      const D = C / 1e3, O = Vt.history.filter((M) => M.time > D - 60);
      O.push({ time: D, fps: w * 1e3 / (C - T) }), nn({ history: O, updated: y ? sm.format(y) : "" }), T = C, w = 0;
    }
    requestAnimationFrame(A);
  }
  document.addEventListener("visibilitychange", () => {
    T = performance.now(), w = 0;
  }), requestAnimationFrame(A);
}
function om(a) {
  return a.defaultPrevented || a.isComposing || a.ctrlKey || a.altKey || a.metaKey || !!document.activeElement?.closest("input, textarea, select, [contenteditable]") || !!document.querySelector('[role="dialog"]:not(.deck-panel), [role="alertdialog"], [aria-modal="true"], dialog[open]');
}
function I4({ history: a }) {
  const l = v.useId(), r = a.at(-1), s = Math.max(1, ...a.map((f) => f.fps)), u = [];
  return a.forEach((f, d) => {
    (!d || f.time - a[d - 1].time > 1.5) && u.push([]);
    const h = 278 - (r.time - f.time) * 276 / 60;
    u.at(-1).push(`${h.toFixed(1)},${(35 - 30 * f.fps / s).toFixed(1)}`);
  }), /* @__PURE__ */ S.jsxs("div", { className: "trend", children: [
    /* @__PURE__ */ S.jsxs("div", { className: "metric", children: [
      /* @__PURE__ */ S.jsx("span", { children: "页面帧率" }),
      /* @__PURE__ */ S.jsxs("strong", { children: [
        r?.fps.toFixed(0) ?? "--",
        " ",
        /* @__PURE__ */ S.jsx("small", { children: "FPS" })
      ] })
    ] }),
    /* @__PURE__ */ S.jsxs("div", { className: "trend-chart", children: [
      /* @__PURE__ */ S.jsxs("svg", { width: "100%", height: "40", viewBox: "0 0 280 40", preserveAspectRatio: "none", "aria-hidden": !0, children: [
        /* @__PURE__ */ S.jsx("defs", { children: /* @__PURE__ */ S.jsxs("linearGradient", { id: l, x2: "0", y2: "1", children: [
          /* @__PURE__ */ S.jsx("stop", { stopColor: "currentColor", stopOpacity: ".22" }),
          /* @__PURE__ */ S.jsx("stop", { offset: "1", stopColor: "currentColor", stopOpacity: ".01" })
        ] }) }),
        /* @__PURE__ */ S.jsx("path", { d: "M0 5H280M0 20H280M0 35H280", stroke: "currentColor", opacity: ".16", strokeDasharray: "2 3" }),
        u.map((f) => /* @__PURE__ */ S.jsxs("g", { children: [
          /* @__PURE__ */ S.jsx("polygon", { points: `${f[0].split(",")[0]},40 ${f.join(" ")} ${f.at(-1).split(",")[0]},40`, fill: `url(#${l})` }),
          /* @__PURE__ */ S.jsx("polyline", { points: f.join(" "), stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round", fill: "none" }),
          /* @__PURE__ */ S.jsx("circle", { cx: f.at(-1).split(",")[0], cy: f.at(-1).split(",")[1], r: "2", fill: "currentColor" })
        ] }, f[0]))
      ] }),
      !r && /* @__PURE__ */ S.jsx("span", { children: "等待采样" })
    ] })
  ] });
}
const J4 = v.memo(function({ view: l }) {
  const r = Math.floor(performance.now() / 1e3), s = [Math.floor(r / 3600), Math.floor(r / 60) % 60, r % 60].map((u) => String(u).padStart(2, "0")).join(":");
  return /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
    /* @__PURE__ */ S.jsxs("header", { children: [
      /* @__PURE__ */ S.jsx("h2", { children: "系统性能" }),
      /* @__PURE__ */ S.jsxs("span", { children: [
        l.status,
        " · 最近 60 秒"
      ] })
    ] }),
    /* @__PURE__ */ S.jsx(I4, { history: l.history }),
    /* @__PURE__ */ S.jsx("div", { className: "metric-list", children: /* @__PURE__ */ S.jsxs("div", { className: "metric", children: [
      /* @__PURE__ */ S.jsx("span", { children: "页面运行时长" }),
      /* @__PURE__ */ S.jsx("strong", { children: s })
    ] }) }),
    /* @__PURE__ */ S.jsxs("details", { className: "viewer-logs", children: [
      /* @__PURE__ */ S.jsxs("summary", { children: [
        "运行日志 ",
        /* @__PURE__ */ S.jsx("span", { children: l.logs.length }),
        /* @__PURE__ */ S.jsx(dO, {})
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "logs-list", children: [
        l.logs.map((u) => /* @__PURE__ */ S.jsxs("div", { children: [
          /* @__PURE__ */ S.jsx("time", { children: u.time }),
          /* @__PURE__ */ S.jsx("b", { className: u.level, children: u.level.toUpperCase() }),
          /* @__PURE__ */ S.jsx("span", { children: u.message })
        ] }, u.id)),
        !l.logs.length && /* @__PURE__ */ S.jsx("p", { children: "暂无运行记录" })
      ] }),
      /* @__PURE__ */ S.jsx(Le, { variant: "soft", size: "1", disabled: !l.logs.length, onClick: () => nn({ logs: [] }), children: "清空日志" })
    ] })
  ] });
}), W4 = [
  ["free-view", "自由", VS],
  ["robot-view", "机器人", Bm],
  ["smpl-view", "真人", XS]
];
function Rb(a, l) {
  return a ? /失败|错误/.test(a) ? "status-error" : /已连接|就绪|运行中|已完成/.test(a) ? "status-running" : /启动中|监听|预热|等待/.test(a) ? "status-connecting" : "status-idle" : l;
}
function ez({ view: a, filename: l, theme: r, hide: s }) {
  const { scene: u, tcp: f, udp: d, health: h, status: g } = a, b = `${g} · TCP 机器人：${f || g} · UDP 人体：${d || g}`;
  return /* @__PURE__ */ S.jsxs("header", { className: "glass telemetry-bar", children: [
    /* @__PURE__ */ S.jsxs("div", { className: "wordmark", children: [
      /* @__PURE__ */ S.jsx(j2, {}),
      /* @__PURE__ */ S.jsx("h1", { children: "SymbioSim" })
    ] }),
    /* @__PURE__ */ S.jsxs("div", { className: "contexts", children: [
      /* @__PURE__ */ S.jsxs(Ts, { className: "scene-chip", title: u || "未加载场景", children: [
        /* @__PURE__ */ S.jsx(fO, {}),
        /* @__PURE__ */ S.jsx("span", { children: u || "未加载场景" })
      ] }),
      /* @__PURE__ */ S.jsxs(Ts, { className: "track-chip", title: l || "未加载轨道", children: [
        /* @__PURE__ */ S.jsx(kS, {}),
        /* @__PURE__ */ S.jsx("span", { children: l || "未加载轨道" })
      ] })
    ] }),
    /* @__PURE__ */ S.jsxs(Le, { variant: "surface", className: "link-pill", "aria-controls": "hud", "data-open-controls": !0, title: b, "aria-label": `PC Web ⇄ PICO · ${b}，打开设备连接`, children: [
      /* @__PURE__ */ S.jsx("strong", { children: "PC Web" }),
      /* @__PURE__ */ S.jsx(sO, {}),
      /* @__PURE__ */ S.jsx("strong", { children: "PICO" }),
      /* @__PURE__ */ S.jsxs("span", { className: "link-state", title: `TCP 机器人 · ${f || g}`, children: [
        /* @__PURE__ */ S.jsx("i", { className: `status-dot ${Rb(f, h)}` }),
        "TCP"
      ] }),
      /* @__PURE__ */ S.jsxs("span", { className: "link-state", title: `UDP 人体 · ${d || g}`, children: [
        /* @__PURE__ */ S.jsx("i", { className: `status-dot ${Rb(d, h)}` }),
        "UDP"
      ] })
    ] }),
    /* @__PURE__ */ S.jsx("nav", { className: "camera-switch", "aria-label": "工作台视角", children: W4.map(([y, p, x]) => /* @__PURE__ */ S.jsxs(
      Le,
      {
        variant: "ghost",
        "aria-label": p,
        title: p + "视角",
        "aria-pressed": a.camera === y,
        disabled: a.disabledCameras.includes(y),
        onClick: () => document.getElementById(y)?.click(),
        children: [
          /* @__PURE__ */ S.jsx(x, {}),
          /* @__PURE__ */ S.jsx("span", { children: p })
        ]
      },
      y
    )) }),
    /* @__PURE__ */ S.jsx(R2, { orientation: "vertical" }),
    /* @__PURE__ */ S.jsx(We, { variant: "ghost", className: "tool", title: "纯净视图 (H)", "aria-label": "纯净视图", onClick: s, children: /* @__PURE__ */ S.jsx(TO, {}) }),
    r
  ] });
}
function tz({ theme: a }) {
  const l = Z4(), { toast: r } = l, s = V4(), { marks: u, add: f, save: d, unsaved: h } = Y4(s), [g, b] = v.useState(!1), [y, p] = v.useState(null), x = v.useRef(null);
  v.useEffect(() => {
    if (!r) return;
    const C = setTimeout(() => nn({ toast: null }), r.level === "info" ? 2600 : 5500);
    return () => clearTimeout(C);
  }, [r]);
  function T() {
    g || document.getElementById("panel-close")?.click(), p(null), b(!g);
  }
  const w = v.useEffectEvent((C) => {
    if (om(C) || C.key.startsWith("Arrow") && document.activeElement?.closest("#hud [role=slider], #hud [role=tab]")) return;
    const D = C.key.toLowerCase();
    D === "h" && !C.repeat ? T() : s && (D === " " ? (C.preventDefault(), C.repeat || s.source.toggle.click()) : D === "arrowleft" || D === "arrowright" ? (C.preventDefault(), im(s, D === "arrowleft" ? -1 : 1)) : D === "m" && !C.repeat && f());
  });
  v.useEffect(() => {
    const C = (D) => w(D);
    return document.addEventListener("keydown", C, !0), () => document.removeEventListener("keydown", C, !0);
  }, []), v.useEffect(() => {
    !s && y === "marks" && p(null);
  }, [!!s, y]);
  const A = {
    side: "top",
    align: "end",
    sideOffset: 12,
    collisionPadding: 12,
    onEscapeKeyDown: (C) => {
      om(C) && C.preventDefault();
    }
  };
  return /* @__PURE__ */ S.jsxs("main", { className: "workspace", "data-pure": g, children: [
    /* @__PURE__ */ S.jsx(ez, { view: l, filename: s?.filename, theme: a, hide: T }),
    g && /* @__PURE__ */ S.jsxs(Le, { variant: "surface", className: "glass restore", title: "恢复工作台 (H)", "aria-label": "恢复工作台", onClick: T, children: [
      /* @__PURE__ */ S.jsx(CO, {}),
      /* @__PURE__ */ S.jsx(rc, { size: "1", children: "H" })
    ] }),
    /* @__PURE__ */ S.jsxs("footer", { ref: x, className: "workspace-deck glass", "data-mode": s?.mode ?? "idle", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "deck-row", children: [
        /* @__PURE__ */ S.jsxs("nav", { className: "mode-nav", "aria-label": "工作模式", children: [
          /* @__PURE__ */ S.jsxs(Le, { variant: "surface", "aria-controls": "hud", "data-tab": "controls", "aria-pressed": l.panel === "controls", children: [
            /* @__PURE__ */ S.jsx(GS, {}),
            "控制"
          ] }),
          /* @__PURE__ */ S.jsxs(Le, { variant: "surface", "aria-controls": "hud", "data-tab": "recording", "aria-pressed": l.panel === "recording", children: [
            /* @__PURE__ */ S.jsx(qm, {}),
            "录制与回放"
          ] })
        ] }),
        s ? /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
          /* @__PURE__ */ S.jsxs("div", { className: "active-track", title: s.filename, children: [
            /* @__PURE__ */ S.jsx(SO, {}),
            /* @__PURE__ */ S.jsx("b", { children: s.mode === "motion" ? "S53" : "回放" }),
            " · ",
            /* @__PURE__ */ S.jsx("span", { children: s.filename })
          ] }),
          /* @__PURE__ */ S.jsx(G4, { track: s })
        ] }) : /* @__PURE__ */ S.jsxs(Le, { variant: "ghost", className: "idle-track", "data-open-controls": !0, children: [
          /* @__PURE__ */ S.jsx(kS, {}),
          "加载机器人动作或打开录制回放"
        ] }),
        /* @__PURE__ */ S.jsxs("div", { className: "evaluation-tools", children: [
          /* @__PURE__ */ S.jsxs(Le, { variant: "ghost", className: "tool add-mark", disabled: !s?.canSeek || !s.filename, onClick: f, title: "标记当前时刻 (M)", "aria-label": "标记", children: [
            /* @__PURE__ */ S.jsx(uO, {}),
            /* @__PURE__ */ S.jsx("span", { children: "标记" })
          ] }),
          /* @__PURE__ */ S.jsxs(Wh, { open: y === "marks", onOpenChange: (C) => p(C ? "marks" : null), children: [
            /* @__PURE__ */ S.jsx(nm, { virtualRef: x }),
            /* @__PURE__ */ S.jsx(em, { children: /* @__PURE__ */ S.jsxs(Le, { variant: "ghost", className: "tool marks-summary", disabled: !s, title: "评测标记", "aria-label": `标记列表 ${u.length}`, children: [
              /* @__PURE__ */ S.jsx(bO, {}),
              /* @__PURE__ */ S.jsx("span", { children: "标记列表" }),
              /* @__PURE__ */ S.jsx("b", { children: u.length })
            ] }) }),
            s && /* @__PURE__ */ S.jsx(tm, { ...A, "data-panel-overlay": !0, className: "glass deck-panel evaluation", "aria-label": "评测标记", children: /* @__PURE__ */ S.jsx(k4, { track: s, scene: l.scene, marks: u, save: d, unsaved: h }) })
          ] }),
          /* @__PURE__ */ S.jsxs(Wh, { open: y === "monitor", onOpenChange: (C) => p(C ? "monitor" : null), children: [
            /* @__PURE__ */ S.jsx(nm, { virtualRef: x }),
            /* @__PURE__ */ S.jsx(em, { children: /* @__PURE__ */ S.jsxs(Le, { variant: "ghost", className: "tool monitor-summary", "aria-label": "系统性能与运行日志", title: `${l.status} · 系统性能与运行日志`, children: [
              /* @__PURE__ */ S.jsx(HS, {}),
              /* @__PURE__ */ S.jsxs("span", { children: [
                l.history.at(-1)?.fps.toFixed(0) ?? "--",
                " FPS"
              ] })
            ] }) }),
            /* @__PURE__ */ S.jsx(tm, { ...A, "data-panel-overlay": !0, className: "glass deck-panel monitor-panel", "aria-label": "系统性能", children: /* @__PURE__ */ S.jsx(J4, { view: l }) })
          ] })
        ] })
      ] }),
      s && /* @__PURE__ */ S.jsx(K4, { track: s, marks: u }, s.mode + s.filename)
    ] }),
    r && !g && /* @__PURE__ */ S.jsxs("div", { className: "glass viewer-notice", role: "status", children: [
      r.level === "error" ? /* @__PURE__ */ S.jsx(hO, { className: "warn" }) : /* @__PURE__ */ S.jsx(vO, { className: "info" }),
      /* @__PURE__ */ S.jsx("span", { children: r.message }),
      /* @__PURE__ */ S.jsx(We, { variant: "ghost", color: "gray", "aria-label": "关闭通知", onClick: () => nn({ toast: null }), children: /* @__PURE__ */ S.jsx(Ym, {}) })
    ] })
  ] });
}
const U2 = "embodiedar-opening-seen", Nb = "(prefers-reduced-motion: reduce)";
function Ob() {
  try {
    sessionStorage.setItem(U2, "1");
  } catch {
  }
}
function nz() {
  const [a, l] = v.useState(() => {
    if (window.matchMedia(Nb).matches)
      return Ob(), !1;
    try {
      return sessionStorage.getItem(U2) !== "1";
    } catch {
      return !0;
    }
  }), [r, s] = v.useState(null), u = v.useCallback(() => {
    Ob(), l(!1);
  }, []);
  return v.useEffect(() => {
    if (!r || !a) return;
    const f = new AbortController(), { signal: d } = f;
    window.matchMedia(Nb).addEventListener("change", u, { signal: d });
    let g;
    const b = window.setTimeout(u, 6e3);
    async function y(p) {
      const { createOpeningCloud: x } = await import("./opening-cloud-CYObmW_K.js");
      if (d.aborted) return;
      const T = await x(p, d);
      if (d.aborted) return;
      const w = performance.now();
      document.documentElement.dataset.opening = "";
      function A(C) {
        const D = Math.max(0, (C - w) / 1e3);
        if (D >= 4) return u();
        D <= 3.12 && T(D), g = requestAnimationFrame(A);
      }
      A(w);
    }
    return y(r).catch((p) => {
      d.aborted || (console.warn("[SymbioSim] 无法加载开场，直接进入工作区", p), u());
    }), () => {
      f.abort(), clearTimeout(b), cancelAnimationFrame(g), delete document.documentElement.dataset.opening;
    };
  }, [r, a, u]), a ? /* @__PURE__ */ S.jsx(E2, { open: !0, onOpenChange: (f) => {
    f || u();
  }, children: /* @__PURE__ */ S.jsxs(
    T2,
    {
      className: "opening-experience",
      "data-panel-overlay": !0,
      maxWidth: "none",
      onPointerDownOutside: (f) => f.preventDefault(),
      onCloseAutoFocus: (f) => f.preventDefault(),
      children: [
        /* @__PURE__ */ S.jsxs(C2, { className: "opening-brand", children: [
          /* @__PURE__ */ S.jsx(j2, {}),
          "SymbioSim"
        ] }),
        /* @__PURE__ */ S.jsx(S2, { children: /* @__PURE__ */ S.jsx(A2, { children: "镜头从侧面拉远，左侧的真人与右侧的机器人握手。开场结束后自动进入三维工作区。按 Esc 可跳过。" }) }),
        /* @__PURE__ */ S.jsx("canvas", { ref: s, "aria-hidden": "true" }),
        /* @__PURE__ */ S.jsx(Le, { type: "button", variant: "surface", className: "opening-skip", onClick: u, autoFocus: !0, children: "跳过" })
      ]
    }
  ) }) : null;
}
const st = { disabled: !0, "data-disabled": void 0 };
function az({ dark: a, setDark: l }) {
  const r = () => {
    const s = !a;
    document.documentElement.classList.toggle("dark", s);
    try {
      localStorage.setItem("embodiedar-theme", s ? "dark" : "light");
    } catch {
    }
    l(s), window.dispatchEvent(new CustomEvent("embodiedar:theme", { detail: s ? "dark" : "light" }));
  };
  return /* @__PURE__ */ S.jsx(We, { id: "theme-toggle", variant: "ghost", color: "gray", size: "1", onClick: r, "aria-label": a ? "切换浅色主题" : "切换深色主题", title: a ? "切换浅色主题" : "切换深色主题", children: a ? /* @__PURE__ */ S.jsx(OO, { "aria-hidden": "true" }) : /* @__PURE__ */ S.jsx(AO, { "aria-hidden": "true" }) });
}
function lz() {
  const a = $4();
  return /* @__PURE__ */ S.jsx("span", { className: "last-update", children: a ? `最近更新 ${a}` : "等待状态更新" });
}
function nr({ icon: a, title: l, action: r, children: s }) {
  return /* @__PURE__ */ S.jsxs(x2, { className: "control-card", size: "1", children: [
    /* @__PURE__ */ S.jsxs(lr, { align: "center", justify: "between", mb: "2", children: [
      /* @__PURE__ */ S.jsxs(lc, { as: "h2", size: "2", children: [
        /* @__PURE__ */ S.jsx(a, { "aria-hidden": "true" }),
        l
      ] }),
      r
    ] }),
    /* @__PURE__ */ S.jsx(v2, { children: s })
  ] });
}
function iz({ id: a, children: l }) {
  const [r, s] = v.useState(!0), u = v.useRef(null);
  return /* @__PURE__ */ S.jsxs("div", { className: "switch-row", children: [
    /* @__PURE__ */ S.jsx(ic, { as: "label", size: "1", htmlFor: `${a}-switch`, children: l }),
    /* @__PURE__ */ S.jsx("input", { ref: u, id: a, type: "checkbox", defaultChecked: !0, hidden: !0 }),
    /* @__PURE__ */ S.jsx(O2, { size: "1", id: `${a}-switch`, checked: r, onCheckedChange: (f) => {
      s(f), u.current && (u.current.checked = f, u.current.dispatchEvent(new Event("change", { bubbles: !0 })));
    } })
  ] });
}
function B2({ id: a = "playback-progress", label: l = "回放位置" }) {
  const r = v.useRef(null), s = v.useCallback((g) => {
    g?.querySelector('[role="slider"]')?.setAttribute("aria-label", l);
  }, [l]), u = v.useRef(null), [f, d] = v.useState({ value: 0, max: 0, disabled: !0 });
  v.useEffect(() => {
    const g = () => {
      const b = r.current, y = { value: Number(b.value), max: Number(b.max), disabled: b.disabled };
      d((p) => p.value === y.value && p.max === y.max && p.disabled === y.disabled ? p : y);
    };
    return window.addEventListener("embodiedar:controls", g), g(), () => window.removeEventListener("embodiedar:controls", g);
  }, []);
  const h = (g, b) => {
    if (r.current) {
      if (r.current.value = String(g[0]), d((y) => ({ ...y, value: g[0] })), b)
        u.current = g[0], r.current.dispatchEvent(new Event("input", { bubbles: !0 }));
      else if (u.current === g[0]) {
        u.current = null;
        return;
      } else
        u.current = null;
      r.current.dispatchEvent(new Event(b ? "change" : "input", { bubbles: !0 }));
    }
  };
  return /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
    /* @__PURE__ */ S.jsx("input", { id: a, ref: r, type: "range", min: "0", max: "0", step: "any", defaultValue: "0", disabled: !0, hidden: !0 }),
    /* @__PURE__ */ S.jsx(
      N2,
      {
        ref: s,
        size: "1",
        value: [Math.min(f.value, f.max)],
        min: 0,
        max: f.max || 1,
        step: 0.01,
        disabled: f.disabled || !f.max,
        onPointerDownCapture: () => {
          f.disabled || r.current?.dispatchEvent(new Event("embodiedar:seek-start"));
        },
        onValueChange: (g) => h(g, !1),
        onValueCommit: (g) => h(g, !0)
      }
    )
  ] });
}
function rz() {
  return /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
    /* @__PURE__ */ S.jsxs(nr, { icon: K1, title: "设备连接", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ S.jsxs(Le, { id: "connect-devices", ...st, children: [
          /* @__PURE__ */ S.jsx(K1, {}),
          "连接设备"
        ] }),
        /* @__PURE__ */ S.jsxs(Le, { id: "stop", variant: "surface", color: "red", ...st, children: [
          /* @__PURE__ */ S.jsx(Du, {}),
          "停止"
        ] })
      ] }),
      /* @__PURE__ */ S.jsxs("details", { className: "device-details", children: [
        /* @__PURE__ */ S.jsxs("summary", { children: [
          /* @__PURE__ */ S.jsx(HS, { "aria-hidden": "true" }),
          "设备运行详情",
          /* @__PURE__ */ S.jsx(qS, { "aria-hidden": "true" })
        ] }),
        /* @__PURE__ */ S.jsx("pre", { id: "device-status", className: "compact-status", children: "等待设备连接" })
      ] })
    ] }),
    /* @__PURE__ */ S.jsxs(nr, { icon: Bm, title: "机器人动作", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "motion-file-row", children: [
        /* @__PURE__ */ S.jsx("select", { id: "s53-motion-select", "aria-label": "选择 S53 JSON 动作文件", disabled: !0, children: /* @__PURE__ */ S.jsx("option", { value: "", children: "正在读取动作列表…" }) }),
        /* @__PURE__ */ S.jsxs(Le, { id: "s53-motion-load", variant: "soft", ...st, children: [
          /* @__PURE__ */ S.jsx(YS, {}),
          /* @__PURE__ */ S.jsx("span", { id: "s53-motion-load-label", children: "加载" })
        ] })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "playback-buttons motion-buttons", children: [
        /* @__PURE__ */ S.jsx(We, { id: "s53-motion-rewind", variant: "surface", className: "motion-side-control", "aria-label": "回到动作开头", title: "回到动作开头", ...st, children: /* @__PURE__ */ S.jsx(Hm, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ S.jsxs(We, { id: "s53-motion-toggle", className: "motion-toggle", "aria-label": "播放动作", title: "播放动作", ...st, children: [
          /* @__PURE__ */ S.jsx("span", { "data-motion-icon": "play", children: /* @__PURE__ */ S.jsx(Mu, { "aria-hidden": "true" }) }),
          /* @__PURE__ */ S.jsx("span", { "data-motion-icon": "pause", hidden: !0, children: /* @__PURE__ */ S.jsx(Lm, { "aria-hidden": "true" }) })
        ] }),
        /* @__PURE__ */ S.jsx(We, { id: "s53-motion-stop", variant: "surface", className: "motion-side-control", "aria-label": "停止动作", title: "停止动作", ...st, children: /* @__PURE__ */ S.jsx(Du, { "aria-hidden": "true" }) })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "playback-timeline", children: [
        /* @__PURE__ */ S.jsx(B2, { id: "s53-motion-progress", label: "动作位置" }),
        /* @__PURE__ */ S.jsx("div", { id: "s53-motion-time", className: "playback-time", children: "0:00.0 / 0:00.0" })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "speed-controls motion-speed-controls", children: [
        /* @__PURE__ */ S.jsx("span", { children: "动作速度" }),
        /* @__PURE__ */ S.jsx("div", { className: "speed-options", role: "group", "aria-label": "动作倍速", children: [0.5, 1, 2].map((a) => /* @__PURE__ */ S.jsxs(Le, { "data-motion-speed": a, variant: "surface", size: "1", ...st, children: [
          a,
          "×"
        ] }, a)) })
      ] }),
      /* @__PURE__ */ S.jsx("pre", { id: "s53-motion-status", className: "compact-status", children: "尚未加载机器人动作" }),
      /* @__PURE__ */ S.jsx("div", { id: "s53-motion-message", className: "control-message", role: "status", "aria-live": "polite" })
    ] }),
    /* @__PURE__ */ S.jsxs(nr, { icon: yO, title: "场景与显示", action: /* @__PURE__ */ S.jsx(iz, { id: "show-registered-scene", children: "显示三维场景" }), children: [
      /* @__PURE__ */ S.jsxs("div", { className: "recording-file-row", children: [
        /* @__PURE__ */ S.jsx("select", { id: "scene-select", "aria-label": "选择场景文件", disabled: !0, children: /* @__PURE__ */ S.jsx("option", { value: "", children: "正在读取场景列表…" }) }),
        /* @__PURE__ */ S.jsx(We, { id: "scenes-refresh", variant: "surface", "aria-label": "刷新场景列表", title: "刷新场景列表", children: /* @__PURE__ */ S.jsx(PS, {}) })
      ] }),
      /* @__PURE__ */ S.jsx("div", { id: "scene-message", className: "control-message", role: "status", "aria-live": "polite" })
    ] })
  ] });
}
function sz() {
  return /* @__PURE__ */ S.jsxs(S.Fragment, { children: [
    /* @__PURE__ */ S.jsxs(nr, { icon: qm, title: "动作录制", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ S.jsxs(Le, { id: "recording-start", ...st, children: [
          /* @__PURE__ */ S.jsx(mO, {}),
          "开始录制"
        ] }),
        /* @__PURE__ */ S.jsxs(Le, { id: "recording-stop", variant: "surface", ...st, children: [
          /* @__PURE__ */ S.jsx(Du, {}),
          "结束录制"
        ] })
      ] }),
      /* @__PURE__ */ S.jsx("pre", { id: "recording-status", className: "compact-status", role: "status", children: "正在检查录制状态…" })
    ] }),
    /* @__PURE__ */ S.jsxs(nr, { icon: gO, title: "录制文件", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "recording-file-row", children: [
        /* @__PURE__ */ S.jsx("select", { id: "recording-select", "aria-label": "录制文件", disabled: !0, children: /* @__PURE__ */ S.jsx("option", { value: "", children: "正在读取文件…" }) }),
        /* @__PURE__ */ S.jsx(We, { id: "recordings-refresh", variant: "surface", "aria-label": "刷新录制列表", title: "刷新录制列表", ...st, children: /* @__PURE__ */ S.jsx(PS, {}) })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ S.jsxs(Le, { id: "playback-load", variant: "soft", ...st, children: [
          /* @__PURE__ */ S.jsx(YS, {}),
          "打开回放"
        ] }),
        /* @__PURE__ */ S.jsxs(Le, { id: "recording-delete", variant: "surface", color: "red", ...st, children: [
          /* @__PURE__ */ S.jsx(Vm, {}),
          "删除记录"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ S.jsxs(nr, { icon: Mu, title: "回放控制", children: [
      /* @__PURE__ */ S.jsxs("div", { className: "playback-buttons motion-buttons", children: [
        /* @__PURE__ */ S.jsx(We, { id: "playback-rewind", variant: "surface", className: "motion-side-control", "aria-label": "回到回放开头", title: "回到回放开头", ...st, children: /* @__PURE__ */ S.jsx(Hm, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ S.jsxs(We, { id: "playback-toggle", className: "motion-toggle", "aria-label": "播放回放", title: "播放回放", ...st, children: [
          /* @__PURE__ */ S.jsx("span", { "data-playback-icon": "play", children: /* @__PURE__ */ S.jsx(Mu, { "aria-hidden": "true" }) }),
          /* @__PURE__ */ S.jsx("span", { "data-playback-icon": "pause", hidden: !0, children: /* @__PURE__ */ S.jsx(Lm, { "aria-hidden": "true" }) })
        ] }),
        /* @__PURE__ */ S.jsx(We, { id: "playback-stop", variant: "surface", className: "motion-side-control", "aria-label": "停止回放", title: "停止回放", ...st, children: /* @__PURE__ */ S.jsx(Du, { "aria-hidden": "true" }) })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "playback-timeline", children: [
        /* @__PURE__ */ S.jsx(B2, {}),
        /* @__PURE__ */ S.jsx("div", { id: "playback-time", className: "playback-time", children: "0:00.0 / 0:00.0" })
      ] }),
      /* @__PURE__ */ S.jsxs("div", { className: "speed-controls", children: [
        /* @__PURE__ */ S.jsx("span", { children: "播放速度" }),
        /* @__PURE__ */ S.jsx("div", { className: "speed-options", children: [0.5, 1, 2].map((a) => /* @__PURE__ */ S.jsxs(Le, { "data-playback-speed": a, variant: "surface", size: "1", ...st, children: [
          a,
          "×"
        ] }, a)) })
      ] }),
      /* @__PURE__ */ S.jsx("pre", { id: "playback-status", className: "compact-status", children: "正在检查回放状态…" }),
      /* @__PURE__ */ S.jsxs(Le, { id: "playback-exit", variant: "surface", ...st, children: [
        /* @__PURE__ */ S.jsx(EO, {}),
        "退出回放"
      ] })
    ] }),
    /* @__PURE__ */ S.jsx("div", { id: "recording-playback-message", className: "control-message", role: "status" })
  ] });
}
function oz() {
  const a = UN();
  return /* @__PURE__ */ S.jsxs(D2, { defaultValue: "controls", className: "workspace-tabs", onValueChange: (l) => {
    const r = document.querySelector(".tab-content");
    r && (r.scrollTop = 0);
    const s = document.getElementById(`tab-${l}`);
    s && !a && eO(s, { opacity: [0.6, 1], y: [4, 0] }, { duration: 0.16 });
  }, children: [
    /* @__PURE__ */ S.jsxs(M2, { className: "workspace-tab-list", "aria-label": "控制面板页签", children: [
      /* @__PURE__ */ S.jsxs(am, { id: "controls-tab", "aria-controls": "tab-controls", value: "controls", children: [
        /* @__PURE__ */ S.jsx(GS, {}),
        "控制"
      ] }),
      /* @__PURE__ */ S.jsxs(am, { id: "recording-tab", "aria-controls": "tab-recording", value: "recording", children: [
        /* @__PURE__ */ S.jsx(qm, {}),
        "录制与回放"
      ] })
    ] }),
    /* @__PURE__ */ S.jsxs("div", { className: "tab-content", children: [
      /* @__PURE__ */ S.jsx(lm, { id: "tab-controls", "aria-labelledby": "controls-tab", value: "controls", forceMount: !0, children: /* @__PURE__ */ S.jsx(rz, {}) }),
      /* @__PURE__ */ S.jsx(lm, { id: "tab-recording", "aria-labelledby": "recording-tab", value: "recording", forceMount: !0, children: /* @__PURE__ */ S.jsx(sz, {}) })
    ] })
  ] });
}
function uz() {
  const [a, l] = v.useState(null), r = v.useRef(null), s = (u) => {
    r.current?.(u), r.current = null, l(null), requestAnimationFrame(() => window.dispatchEvent(new Event("embodiedar:dialog-close")));
  };
  return v.useEffect(() => {
    const u = (f) => {
      const d = f.detail;
      r.current?.(!1), r.current = d.resolve, l(d.filename);
    };
    return window.addEventListener("embodiedar:confirm-delete", u), () => {
      window.removeEventListener("embodiedar:confirm-delete", u), r.current?.(!1);
    };
  }, []), /* @__PURE__ */ S.jsx(u2, { open: a !== null, onOpenChange: (u) => {
    u || s(!1);
  }, children: /* @__PURE__ */ S.jsxs(c2, { "data-panel-overlay": !0, maxWidth: "420px", children: [
    /* @__PURE__ */ S.jsx(f2, { children: "删除这条录制？" }),
    /* @__PURE__ */ S.jsxs(d2, { size: "2", color: "gray", children: [
      a,
      " 将被永久删除，此操作无法撤销。"
    ] }),
    /* @__PURE__ */ S.jsxs(lr, { justify: "end", gap: "2", mt: "4", children: [
      /* @__PURE__ */ S.jsx(m2, { children: /* @__PURE__ */ S.jsx(Le, { color: "gray", variant: "soft", children: "取消" }) }),
      /* @__PURE__ */ S.jsx(h2, { children: /* @__PURE__ */ S.jsxs(Le, { color: "red", onClick: () => s(!0), children: [
        /* @__PURE__ */ S.jsx(Vm, { size: 15 }),
        "确认删除"
      ] }) })
    ] })
  ] }) });
}
function cz() {
  const [a, l] = v.useState(() => document.documentElement.classList.contains("dark"));
  return /* @__PURE__ */ S.jsx(Ds, { appearance: a ? "dark" : "light", grayColor: "slate", radius: "medium", scaling: "95%", hasBackground: !1, children: /* @__PURE__ */ S.jsxs(zN, { reducedMotion: "user", transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] }, children: [
    /* @__PURE__ */ S.jsx(nz, {}),
    /* @__PURE__ */ S.jsx(uz, {}),
    /* @__PURE__ */ S.jsx(We, { id: "sidebar-toggle", variant: "ghost", color: "gray", className: "sidebar-toggle is-collapsed", "aria-label": "展开 SymbioSim 控制面板", "aria-controls": "hud", "aria-expanded": "false", title: "移至左侧边缘展开控制面板", children: /* @__PURE__ */ S.jsx(qS, { "aria-hidden": "true" }) }),
    /* @__PURE__ */ S.jsxs("aside", { id: "hud", className: "sidebar is-collapsed", "aria-label": "SymbioSim 控制面板", "aria-hidden": "true", inert: !0, children: [
      /* @__PURE__ */ S.jsxs("header", { className: "sidebar-header", children: [
        /* @__PURE__ */ S.jsxs("div", { className: "system-summary", children: [
          /* @__PURE__ */ S.jsxs(Ts, { variant: "soft", className: "system-badge", children: [
            /* @__PURE__ */ S.jsx("span", { id: "system-status-dot", className: "status-dot status-idle" }),
            /* @__PURE__ */ S.jsx("span", { id: "system-status", children: "等待连接设备" })
          ] }),
          /* @__PURE__ */ S.jsx("div", { id: "status", className: "last-update", role: "status" }),
          /* @__PURE__ */ S.jsx(lz, {}),
          /* @__PURE__ */ S.jsx(We, { id: "panel-close", size: "1", variant: "surface", "aria-label": "关闭控制面板", title: "关闭控制面板", children: /* @__PURE__ */ S.jsx(Ym, {}) })
        ] }),
        /* @__PURE__ */ S.jsxs("div", { id: "error-row", className: "error-row", hidden: !0, children: [
          /* @__PURE__ */ S.jsx("span", { className: "error-label", children: "运行提示" }),
          /* @__PURE__ */ S.jsx("span", { id: "error-message", children: "-" })
        ] }),
        /* @__PURE__ */ S.jsx("div", { id: "renderer-error", className: "error-row", role: "alert", hidden: !0, children: "三维组件加载失败。请检查网络后刷新；仍可切换面板和主题。" })
      ] }),
      /* @__PURE__ */ S.jsxs("section", { className: "view-controls", "aria-labelledby": "view-controls-label", children: [
        /* @__PURE__ */ S.jsx("div", { id: "view-controls-label", className: "section-label", children: "观察视角" }),
        /* @__PURE__ */ S.jsxs("nav", { className: "camera-controls", "aria-label": "相机视角", children: [
          /* @__PURE__ */ S.jsxs(Le, { id: "free-view", variant: "surface", "aria-pressed": "true", ...st, children: [
            /* @__PURE__ */ S.jsx(VS, {}),
            "自由"
          ] }),
          /* @__PURE__ */ S.jsxs(Le, { id: "robot-view", variant: "surface", "aria-pressed": "false", ...st, children: [
            /* @__PURE__ */ S.jsx(Bm, {}),
            "机器人"
          ] }),
          /* @__PURE__ */ S.jsxs(Le, { id: "smpl-view", variant: "surface", "aria-pressed": "false", ...st, children: [
            /* @__PURE__ */ S.jsx(XS, {}),
            "真人"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ S.jsx(oz, {}),
      /* @__PURE__ */ S.jsxs("footer", { className: "panel-footer", children: [
        /* @__PURE__ */ S.jsxs("span", { children: [
          /* @__PURE__ */ S.jsx(oO, { "aria-hidden": "true" }),
          "点击画面或按键收起"
        ] }),
        /* @__PURE__ */ S.jsx(rc, { size: "1", children: "Esc" })
      ] })
    ] }),
    /* @__PURE__ */ S.jsx(tz, { theme: /* @__PURE__ */ S.jsx(az, { dark: a, setDark: l }) })
  ] }) });
}
function fz() {
  const a = document.getElementById("hud"), l = document.getElementById("sidebar-toggle"), r = 280;
  let s, u, f = !1, d = !1, h = l, g = !1, b = !1, y = !1, p = !1;
  const x = /* @__PURE__ */ new Set();
  function T() {
    clearTimeout(s);
  }
  function w() {
    const O = document.getElementById("recording-tab").getAttribute("data-state") === "active";
    nn({ panel: f ? O ? "recording" : "controls" : void 0 });
  }
  new MutationObserver(w).observe(document.getElementById("recording-tab"), {
    attributes: !0,
    attributeFilter: ["data-state"]
  });
  function A(O) {
    if (T(), f === O) return;
    f = O, !O && a.contains(document.activeElement) && h.focus({ preventScroll: !0 }), O || (d = !1, a.removeAttribute("data-pinned"), h = l), w(), u?.stop();
    const M = a.getBoundingClientRect().width + parseFloat(getComputedStyle(a).left), j = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    u = aO(a, { transform: `translateX(${O ? 0 : -M}px)` }, {
      duration: j ? 0 : 0.18,
      ease: [0.22, 1, 0.36, 1]
    }), a.inert = !O, a.classList.toggle("is-collapsed", !O), a.setAttribute("aria-hidden", String(!O)), l.classList.toggle("is-collapsed", !O), l.setAttribute("aria-expanded", String(O)), l.setAttribute("aria-label", `${O ? "收起" : "展开"} SymbioSim 控制面板`);
  }
  function C() {
    T(), !(!f || d) && (s = setTimeout(() => {
      if (document.querySelector("[data-panel-overlay]")) return;
      if (u?.state === "running") return C();
      const O = b && a.contains(document.activeElement);
      !d && !g && !O && !y && !p && !x.size && A(!1);
    }, r));
  }
  for (const O of [a, l])
    O.addEventListener("pointerenter", (M) => {
      M.pointerType === "mouse" && (g = !0, T());
    }), O.addEventListener("pointerleave", (M) => {
      M.pointerType === "mouse" && (g = !1, C());
    });
  l.addEventListener("pointermove", (O) => {
    O.pointerType === "mouse" && !O.buttons && A(!0);
  }), document.getElementById("panel-close").addEventListener("click", () => A(!1)), l.addEventListener("click", (O) => {
    O.pointerType === "mouse" ? A(!0) : A(!f);
  }), document.querySelector(".workspace").addEventListener("click", (O) => {
    const M = O.target.closest("button[data-tab], button[data-open-controls]");
    if (!M) return;
    const j = M.dataset.tab || "controls";
    if (d && M.getAttribute("aria-pressed") === "true") return A(!1);
    d = !0, a.setAttribute("data-pinned", ""), h = M, A(!0);
    const P = document.getElementById(j + "-tab");
    P.focus({ preventScroll: !0 }), M.hasAttribute("data-open-controls") && (a.querySelector(".tab-content").scrollTop = 0), P.click();
  }), document.addEventListener("pointerdown", (O) => {
    document.querySelector("[data-panel-overlay]") || (b = !1, a.contains(O.target) ? (y = O.target.tagName === "SELECT", y || x.add(O.pointerId), T()) : !l.contains(O.target) && !O.target.closest(".mode-nav, [data-open-controls]") && (y = !1, g = !1, (!d || O.target.closest("#scene")) && A(!1)));
  }, !0), document.addEventListener("pointermove", (O) => {
    !y || O.pointerType !== "mouse" || O.buttons || O.target.tagName !== "SELECT" && (y = !1, g = a.contains(O.target) || l.contains(O.target), C());
  });
  function D(O) {
    if (!x.delete(O.pointerId)) return;
    const M = document.elementFromPoint(O.clientX, O.clientY);
    g = a.contains(M) || l.contains(M), O.pointerType === "mouse" && C();
  }
  window.addEventListener("pointerup", D), window.addEventListener("pointercancel", D), document.addEventListener("keydown", (O) => {
    O.key === "Tab" && (b = !0), !om(O) && O.key === "Escape" && f && !p && !document.querySelector(".workspace-deck [aria-expanded=true]") && (y ? (y = !1, C()) : A(!1));
  }), a.addEventListener("focusin", () => A(!0)), a.addEventListener("focusout", () => {
    y = !1, C();
  }), a.addEventListener("change", (O) => {
    O.target.tagName === "SELECT" && (y = !1, C());
  });
  for (const O of a.querySelectorAll('input[type="file"]')) {
    O.addEventListener("click", () => {
      p = !0, T();
    });
    for (const M of ["change", "cancel"])
      O.addEventListener(M, () => {
        p = !1, C();
      });
  }
  window.addEventListener("focus", () => {
    p && (p = !1, C());
  }), window.addEventListener("resize", () => {
    if (!f) {
      u?.stop();
      const O = a.getBoundingClientRect().width + parseFloat(getComputedStyle(a).left);
      a.style.transform = `translateX(${-O}px)`;
    }
  }), window.addEventListener("embodiedar:dialog-close", C), A(!1);
}
Vu.flushSync(() => PA.createRoot(document.getElementById("ui-root")).render(/* @__PURE__ */ S.jsx(cz, {})));
fz();
Q4();
const dz = "/main.js";
import(
  /* @vite-ignore */
  dz
).catch((a) => {
  console.error("[SymbioSim] 三维组件初始化失败", a);
  const l = document.getElementById("renderer-error");
  l && (l.hidden = !1);
});
