function Iw(n, i) {
  for (var r = 0; r < i.length; r++) {
    const o = i[r];
    if (typeof o != "string" && !Array.isArray(o)) {
      for (const u in o)
        if (u !== "default" && !(u in n)) {
          const f = Object.getOwnPropertyDescriptor(o, u);
          f && Object.defineProperty(n, u, f.get ? f : {
            enumerable: !0,
            get: () => o[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
function Xw(n) {
  return n && n.__esModule && Object.prototype.hasOwnProperty.call(n, "default") ? n.default : n;
}
var ah = { exports: {} }, fo = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var mb;
function Kw() {
  if (mb) return fo;
  mb = 1;
  var n = Symbol.for("react.transitional.element"), i = Symbol.for("react.fragment");
  function r(o, u, f) {
    var d = null;
    if (f !== void 0 && (d = "" + f), u.key !== void 0 && (d = "" + u.key), "key" in u) {
      f = {};
      for (var h in u)
        h !== "key" && (f[h] = u[h]);
    } else f = u;
    return u = f.ref, {
      $$typeof: n,
      type: o,
      key: d,
      ref: u !== void 0 ? u : null,
      props: f
    };
  }
  return fo.Fragment = i, fo.jsx = r, fo.jsxs = r, fo;
}
var pb;
function Fw() {
  return pb || (pb = 1, ah.exports = Kw()), ah.exports;
}
var E = Fw(), rh = { exports: {} }, ho = {}, sh = { exports: {} }, oh = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var gb;
function Zw() {
  return gb || (gb = 1, (function(n) {
    function i(U, G) {
      var F = U.length;
      U.push(G);
      t: for (; 0 < F; ) {
        var Z = F - 1 >>> 1, k = U[Z];
        if (0 < u(k, G))
          U[Z] = G, U[F] = k, F = Z;
        else break t;
      }
    }
    function r(U) {
      return U.length === 0 ? null : U[0];
    }
    function o(U) {
      if (U.length === 0) return null;
      var G = U[0], F = U.pop();
      if (F !== G) {
        U[0] = F;
        t: for (var Z = 0, k = U.length, tt = k >>> 1; Z < tt; ) {
          var ut = 2 * (Z + 1) - 1, yt = U[ut], D = ut + 1, q = U[D];
          if (0 > u(yt, F))
            D < k && 0 > u(q, yt) ? (U[Z] = q, U[D] = F, Z = D) : (U[Z] = yt, U[ut] = F, Z = ut);
          else if (D < k && 0 > u(q, F))
            U[Z] = q, U[D] = F, Z = D;
          else break t;
        }
      }
      return G;
    }
    function u(U, G) {
      var F = U.sortIndex - G.sortIndex;
      return F !== 0 ? F : U.id - G.id;
    }
    if (n.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      n.unstable_now = function() {
        return f.now();
      };
    } else {
      var d = Date, h = d.now();
      n.unstable_now = function() {
        return d.now() - h;
      };
    }
    var y = [], g = [], v = 1, m = null, b = 3, T = !1, w = !1, A = !1, C = !1, O = typeof setTimeout == "function" ? setTimeout : null, M = typeof clearTimeout == "function" ? clearTimeout : null, z = typeof setImmediate < "u" ? setImmediate : null;
    function H(U) {
      for (var G = r(g); G !== null; ) {
        if (G.callback === null) o(g);
        else if (G.startTime <= U)
          o(g), G.sortIndex = G.expirationTime, i(y, G);
        else break;
        G = r(g);
      }
    }
    function I(U) {
      if (A = !1, H(U), !w)
        if (r(y) !== null)
          w = !0, K || (K = !0, it());
        else {
          var G = r(g);
          G !== null && at(I, G.startTime - U);
        }
    }
    var K = !1, N = -1, j = 5, Q = -1;
    function nt() {
      return C ? !0 : !(n.unstable_now() - Q < j);
    }
    function ot() {
      if (C = !1, K) {
        var U = n.unstable_now();
        Q = U;
        var G = !0;
        try {
          t: {
            w = !1, A && (A = !1, M(N), N = -1), T = !0;
            var F = b;
            try {
              e: {
                for (H(U), m = r(y); m !== null && !(m.expirationTime > U && nt()); ) {
                  var Z = m.callback;
                  if (typeof Z == "function") {
                    m.callback = null, b = m.priorityLevel;
                    var k = Z(
                      m.expirationTime <= U
                    );
                    if (U = n.unstable_now(), typeof k == "function") {
                      m.callback = k, H(U), G = !0;
                      break e;
                    }
                    m === r(y) && o(y), H(U);
                  } else o(y);
                  m = r(y);
                }
                if (m !== null) G = !0;
                else {
                  var tt = r(g);
                  tt !== null && at(
                    I,
                    tt.startTime - U
                  ), G = !1;
                }
              }
              break t;
            } finally {
              m = null, b = F, T = !1;
            }
            G = void 0;
          }
        } finally {
          G ? it() : K = !1;
        }
      }
    }
    var it;
    if (typeof z == "function")
      it = function() {
        z(ot);
      };
    else if (typeof MessageChannel < "u") {
      var vt = new MessageChannel(), At = vt.port2;
      vt.port1.onmessage = ot, it = function() {
        At.postMessage(null);
      };
    } else
      it = function() {
        O(ot, 0);
      };
    function at(U, G) {
      N = O(function() {
        U(n.unstable_now());
      }, G);
    }
    n.unstable_IdlePriority = 5, n.unstable_ImmediatePriority = 1, n.unstable_LowPriority = 4, n.unstable_NormalPriority = 3, n.unstable_Profiling = null, n.unstable_UserBlockingPriority = 2, n.unstable_cancelCallback = function(U) {
      U.callback = null;
    }, n.unstable_forceFrameRate = function(U) {
      0 > U || 125 < U ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : j = 0 < U ? Math.floor(1e3 / U) : 5;
    }, n.unstable_getCurrentPriorityLevel = function() {
      return b;
    }, n.unstable_next = function(U) {
      switch (b) {
        case 1:
        case 2:
        case 3:
          var G = 3;
          break;
        default:
          G = b;
      }
      var F = b;
      b = G;
      try {
        return U();
      } finally {
        b = F;
      }
    }, n.unstable_requestPaint = function() {
      C = !0;
    }, n.unstable_runWithPriority = function(U, G) {
      switch (U) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          U = 3;
      }
      var F = b;
      b = U;
      try {
        return G();
      } finally {
        b = F;
      }
    }, n.unstable_scheduleCallback = function(U, G, F) {
      var Z = n.unstable_now();
      switch (typeof F == "object" && F !== null ? (F = F.delay, F = typeof F == "number" && 0 < F ? Z + F : Z) : F = Z, U) {
        case 1:
          var k = -1;
          break;
        case 2:
          k = 250;
          break;
        case 5:
          k = 1073741823;
          break;
        case 4:
          k = 1e4;
          break;
        default:
          k = 5e3;
      }
      return k = F + k, U = {
        id: v++,
        callback: G,
        priorityLevel: U,
        startTime: F,
        expirationTime: k,
        sortIndex: -1
      }, F > Z ? (U.sortIndex = F, i(g, U), r(y) === null && U === r(g) && (A ? (M(N), N = -1) : A = !0, at(I, F - Z))) : (U.sortIndex = k, i(y, U), w || T || (w = !0, K || (K = !0, it()))), U;
    }, n.unstable_shouldYield = nt, n.unstable_wrapCallback = function(U) {
      var G = b;
      return function() {
        var F = b;
        b = G;
        try {
          return U.apply(this, arguments);
        } finally {
          b = F;
        }
      };
    };
  })(oh)), oh;
}
var yb;
function Qw() {
  return yb || (yb = 1, sh.exports = Zw()), sh.exports;
}
var lh = { exports: {} }, Ct = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var vb;
function Jw() {
  if (vb) return Ct;
  vb = 1;
  var n = Symbol.for("react.transitional.element"), i = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), o = Symbol.for("react.strict_mode"), u = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), d = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), y = Symbol.for("react.suspense"), g = Symbol.for("react.memo"), v = Symbol.for("react.lazy"), m = Symbol.for("react.activity"), b = Symbol.for("react.view_transition"), T = Symbol.iterator;
  function w(D) {
    return D === null || typeof D != "object" ? null : (D = T && D[T] || D["@@iterator"], typeof D == "function" ? D : null);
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
  }, C = Object.assign, O = {};
  function M(D, q, W) {
    this.props = D, this.context = q, this.refs = O, this.updater = W || A;
  }
  M.prototype.isReactComponent = {}, M.prototype.setState = function(D, q) {
    if (typeof D != "object" && typeof D != "function" && D != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, D, q, "setState");
  }, M.prototype.forceUpdate = function(D) {
    this.updater.enqueueForceUpdate(this, D, "forceUpdate");
  };
  function z() {
  }
  z.prototype = M.prototype;
  function H(D, q, W) {
    this.props = D, this.context = q, this.refs = O, this.updater = W || A;
  }
  var I = H.prototype = new z();
  I.constructor = H, C(I, M.prototype), I.isPureReactComponent = !0;
  var K = Array.isArray;
  function N() {
  }
  var j = { H: null, A: null, T: null, S: null }, Q = Object.prototype.hasOwnProperty;
  function nt(D, q, W) {
    var et = W.ref;
    return {
      $$typeof: n,
      type: D,
      key: q,
      ref: et !== void 0 ? et : null,
      props: W
    };
  }
  function ot(D, q) {
    return nt(D.type, q, D.props);
  }
  function it(D) {
    return typeof D == "object" && D !== null && D.$$typeof === n;
  }
  function vt(D) {
    var q = { "=": "=0", ":": "=2" };
    return "$" + D.replace(/[=:]/g, function(W) {
      return q[W];
    });
  }
  var At = /\/+/g;
  function at(D, q) {
    return typeof D == "object" && D !== null && D.key != null ? vt("" + D.key) : q.toString(36);
  }
  function U(D) {
    switch (D.status) {
      case "fulfilled":
        return D.value;
      case "rejected":
        throw D.reason;
      default:
        switch (typeof D.status == "string" ? D.then(N, N) : (D.status = "pending", D.then(
          function(q) {
            D.status === "pending" && (D.status = "fulfilled", D.value = q);
          },
          function(q) {
            D.status === "pending" && (D.status = "rejected", D.reason = q);
          }
        )), D.status) {
          case "fulfilled":
            return D.value;
          case "rejected":
            throw D.reason;
        }
    }
    throw D;
  }
  function G(D, q, W, et, ct) {
    var lt = typeof D;
    (lt === "undefined" || lt === "boolean") && (D = null);
    var Tt = !1;
    if (D === null) Tt = !0;
    else
      switch (lt) {
        case "bigint":
        case "string":
        case "number":
          Tt = !0;
          break;
        case "object":
          switch (D.$$typeof) {
            case n:
            case i:
              Tt = !0;
              break;
            case v:
              return Tt = D._init, G(
                Tt(D._payload),
                q,
                W,
                et,
                ct
              );
          }
      }
    if (Tt)
      return ct = ct(D), Tt = et === "" ? "." + at(D, 0) : et, K(ct) ? (W = "", Tt != null && (W = Tt.replace(At, "$&/") + "/"), G(ct, q, W, "", function(Ut) {
        return Ut;
      })) : ct != null && (it(ct) && (ct = ot(
        ct,
        W + (ct.key == null || D && D.key === ct.key ? "" : ("" + ct.key).replace(
          At,
          "$&/"
        ) + "/") + Tt
      )), q.push(ct)), 1;
    Tt = 0;
    var rt = et === "" ? "." : et + ":";
    if (K(D))
      for (var gt = 0; gt < D.length; gt++)
        et = D[gt], lt = rt + at(et, gt), Tt += G(
          et,
          q,
          W,
          lt,
          ct
        );
    else if (gt = w(D), typeof gt == "function")
      for (D = gt.call(D), gt = 0; !(et = D.next()).done; )
        et = et.value, lt = rt + at(et, gt++), Tt += G(
          et,
          q,
          W,
          lt,
          ct
        );
    else if (lt === "object") {
      if (typeof D.then == "function")
        return G(
          U(D),
          q,
          W,
          et,
          ct
        );
      throw q = String(D), Error(
        "Objects are not valid as a React child (found: " + (q === "[object Object]" ? "object with keys {" + Object.keys(D).join(", ") + "}" : q) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Tt;
  }
  function F(D, q, W) {
    if (D == null) return D;
    var et = [], ct = 0;
    return G(D, et, "", "", function(lt) {
      return q.call(W, lt, ct++);
    }), et;
  }
  function Z(D) {
    if (D._status === -1) {
      var q = D._result, W = q();
      W.then(
        function(et) {
          (D._status === 0 || D._status === -1) && (D._status = 1, D._result = et, W.status === void 0 && (W.status = "fulfilled", W.value = et));
        },
        function(et) {
          (D._status === 0 || D._status === -1) && (D._status = 2, D._result = et, W.status === void 0 && (W.status = "rejected", W.reason = et));
        }
      ), D._status === -1 && (D._status = 0, D._result = W);
    }
    if (D._status === 1) return D._result.default;
    throw D._result;
  }
  var k = typeof reportError == "function" ? reportError : function(D) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var q = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof D == "object" && D !== null && typeof D.message == "string" ? String(D.message) : String(D),
        error: D
      });
      if (!window.dispatchEvent(q)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", D);
      return;
    }
    console.error(D);
  };
  function tt(D) {
    var q = j.T, W = {};
    W.types = q !== null ? q.types : null, j.T = W;
    try {
      var et = D(), ct = j.S;
      ct !== null && ct(W, et), typeof et == "object" && et !== null && typeof et.then == "function" && et.then(N, k);
    } catch (lt) {
      k(lt);
    } finally {
      q !== null && W.types !== null && (q.types = W.types), j.T = q;
    }
  }
  function ut(D) {
    var q = j.T;
    if (q !== null) {
      var W = q.types;
      W === null ? q.types = [D] : W.indexOf(D) === -1 && W.push(D);
    } else tt(ut.bind(null, D));
  }
  var yt = {
    map: F,
    forEach: function(D, q, W) {
      F(
        D,
        function() {
          q.apply(this, arguments);
        },
        W
      );
    },
    count: function(D) {
      var q = 0;
      return F(D, function() {
        q++;
      }), q;
    },
    toArray: function(D) {
      return F(D, function(q) {
        return q;
      }) || [];
    },
    only: function(D) {
      if (!it(D))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return D;
    }
  };
  return Ct.Activity = m, Ct.Children = yt, Ct.Component = M, Ct.Fragment = r, Ct.Profiler = u, Ct.PureComponent = H, Ct.StrictMode = o, Ct.Suspense = y, Ct.ViewTransition = b, Ct.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = j, Ct.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(D) {
      return j.H.useMemoCache(D);
    }
  }, Ct.addTransitionType = ut, Ct.cache = function(D) {
    return function() {
      return D.apply(null, arguments);
    };
  }, Ct.cacheSignal = function() {
    return null;
  }, Ct.cloneElement = function(D, q, W) {
    if (D == null)
      throw Error(
        "The argument must be a React element, but you passed " + D + "."
      );
    var et = C({}, D.props), ct = D.key;
    if (q != null)
      for (lt in q.key !== void 0 && (ct = "" + q.key), q)
        !Q.call(q, lt) || lt === "key" || lt === "__self" || lt === "__source" || lt === "ref" && q.ref === void 0 || (et[lt] = q[lt]);
    var lt = arguments.length - 2;
    if (lt === 1) et.children = W;
    else if (1 < lt) {
      for (var Tt = Array(lt), rt = 0; rt < lt; rt++)
        Tt[rt] = arguments[rt + 2];
      et.children = Tt;
    }
    return nt(D.type, ct, et);
  }, Ct.createContext = function(D) {
    return D = {
      $$typeof: d,
      _currentValue: D,
      _currentValue2: D,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, D.Provider = D, D.Consumer = {
      $$typeof: f,
      _context: D
    }, D;
  }, Ct.createElement = function(D, q, W) {
    var et, ct = {}, lt = null;
    if (q != null)
      for (et in q.key !== void 0 && (lt = "" + q.key), q)
        Q.call(q, et) && et !== "key" && et !== "__self" && et !== "__source" && (ct[et] = q[et]);
    var Tt = arguments.length - 2;
    if (Tt === 1) ct.children = W;
    else if (1 < Tt) {
      for (var rt = Array(Tt), gt = 0; gt < Tt; gt++)
        rt[gt] = arguments[gt + 2];
      ct.children = rt;
    }
    if (D && D.defaultProps)
      for (et in Tt = D.defaultProps, Tt)
        ct[et] === void 0 && (ct[et] = Tt[et]);
    return nt(D, lt, ct);
  }, Ct.createRef = function() {
    return { current: null };
  }, Ct.forwardRef = function(D) {
    return { $$typeof: h, render: D };
  }, Ct.isValidElement = it, Ct.lazy = function(D) {
    return {
      $$typeof: v,
      _payload: { _status: -1, _result: D },
      _init: Z
    };
  }, Ct.memo = function(D, q) {
    return {
      $$typeof: g,
      type: D,
      compare: q === void 0 ? null : q
    };
  }, Ct.startTransition = tt, Ct.unstable_useCacheRefresh = function() {
    return j.H.useCacheRefresh();
  }, Ct.use = function(D) {
    return j.H.use(D);
  }, Ct.useActionState = function(D, q, W) {
    return j.H.useActionState(D, q, W);
  }, Ct.useCallback = function(D, q) {
    return j.H.useCallback(D, q);
  }, Ct.useContext = function(D) {
    return j.H.useContext(D);
  }, Ct.useDebugValue = function() {
  }, Ct.useDeferredValue = function(D, q) {
    return j.H.useDeferredValue(D, q);
  }, Ct.useEffect = function(D, q) {
    return j.H.useEffect(D, q);
  }, Ct.useEffectEvent = function(D) {
    return j.H.useEffectEvent(D);
  }, Ct.useId = function() {
    return j.H.useId();
  }, Ct.useImperativeHandle = function(D, q, W) {
    return j.H.useImperativeHandle(D, q, W);
  }, Ct.useInsertionEffect = function(D, q) {
    return j.H.useInsertionEffect(D, q);
  }, Ct.useLayoutEffect = function(D, q) {
    return j.H.useLayoutEffect(D, q);
  }, Ct.useMemo = function(D, q) {
    return j.H.useMemo(D, q);
  }, Ct.useOptimistic = function(D, q) {
    return j.H.useOptimistic(D, q);
  }, Ct.useReducer = function(D, q, W) {
    return j.H.useReducer(D, q, W);
  }, Ct.useRef = function(D) {
    return j.H.useRef(D);
  }, Ct.useState = function(D) {
    return j.H.useState(D);
  }, Ct.useSyncExternalStore = function(D, q, W) {
    return j.H.useSyncExternalStore(
      D,
      q,
      W
    );
  }, Ct.useTransition = function() {
    return j.H.useTransition();
  }, Ct.version = "19.3.1", Ct;
}
var bb;
function Dm() {
  return bb || (bb = 1, lh.exports = Jw()), lh.exports;
}
var uh = { exports: {} }, ze = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Sb;
function $w() {
  if (Sb) return ze;
  Sb = 1;
  var n = Dm();
  function i(v) {
    var m = "https://react.dev/errors/" + v;
    if (1 < arguments.length) {
      m += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var b = 2; b < arguments.length; b++)
        m += "&args[]=" + encodeURIComponent(arguments[b]);
    }
    return "Minified React error #" + v + "; visit " + m + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var o = {
    d: {
      f: r,
      r: function() {
        throw Error(i(522));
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
  function h(v, m, b) {
    var T = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: u,
      key: T == null ? null : T === d ? d : "" + T,
      children: v,
      containerInfo: m,
      implementation: b
    };
  }
  var y = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function g(v, m) {
    if (v === "font") return "";
    if (typeof m == "string")
      return m === "use-credentials" ? m : "";
  }
  return ze.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o, ze.browser = function(v) {
    return { $$typeof: f, _reason: v };
  }, ze.createPortal = function(v, m) {
    var b = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!m || m.nodeType !== 1 && m.nodeType !== 9 && m.nodeType !== 11)
      throw Error(i(299));
    return h(v, m, null, b);
  }, ze.flushSync = function(v) {
    var m = y.T, b = o.p;
    try {
      if (y.T = null, o.p = 2, v) return v();
    } finally {
      y.T = m, o.p = b, o.d.f();
    }
  }, ze.preconnect = function(v, m) {
    typeof v == "string" && (m ? (m = m.crossOrigin, m = typeof m == "string" ? m === "use-credentials" ? m : "" : void 0) : m = null, o.d.C(v, m));
  }, ze.prefetchDNS = function(v) {
    typeof v == "string" && o.d.D(v);
  }, ze.preinit = function(v, m) {
    if (typeof v == "string" && m && typeof m.as == "string") {
      var b = m.as, T = g(b, m.crossOrigin), w = typeof m.integrity == "string" ? m.integrity : void 0, A = typeof m.fetchPriority == "string" ? m.fetchPriority : void 0;
      b === "style" ? o.d.S(
        v,
        typeof m.precedence == "string" ? m.precedence : void 0,
        {
          crossOrigin: T,
          integrity: w,
          fetchPriority: A
        }
      ) : b === "script" && o.d.X(v, {
        crossOrigin: T,
        integrity: w,
        fetchPriority: A,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0
      });
    }
  }, ze.preinitModule = function(v, m) {
    if (typeof v == "string")
      if (typeof m == "object" && m !== null) {
        if (m.as == null || m.as === "script") {
          var b = g(
            m.as,
            m.crossOrigin
          );
          o.d.M(v, {
            crossOrigin: b,
            integrity: typeof m.integrity == "string" ? m.integrity : void 0,
            nonce: typeof m.nonce == "string" ? m.nonce : void 0,
            fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0
          });
        }
      } else m == null && o.d.M(v);
  }, ze.preload = function(v, m) {
    if (typeof v == "string" && typeof m == "object" && m !== null && typeof m.as == "string") {
      var b = m.as, T = g(b, m.crossOrigin);
      o.d.L(v, b, {
        crossOrigin: T,
        integrity: typeof m.integrity == "string" ? m.integrity : void 0,
        nonce: typeof m.nonce == "string" ? m.nonce : void 0,
        type: typeof m.type == "string" ? m.type : void 0,
        fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0,
        referrerPolicy: typeof m.referrerPolicy == "string" ? m.referrerPolicy : void 0,
        imageSrcSet: typeof m.imageSrcSet == "string" ? m.imageSrcSet : void 0,
        imageSizes: typeof m.imageSizes == "string" ? m.imageSizes : void 0,
        media: typeof m.media == "string" ? m.media : void 0
      });
    }
  }, ze.preloadModule = function(v, m) {
    if (typeof v == "string")
      if (m) {
        var b = g(m.as, m.crossOrigin);
        o.d.m(v, {
          as: typeof m.as == "string" && m.as !== "script" ? m.as : void 0,
          crossOrigin: b,
          integrity: typeof m.integrity == "string" ? m.integrity : void 0,
          nonce: typeof m.nonce == "string" ? m.nonce : void 0,
          fetchPriority: typeof m.fetchPriority == "string" ? m.fetchPriority : void 0
        });
      } else o.d.m(v);
  }, ze.requestFormReset = function(v) {
    o.d.r(v);
  }, ze.unstable_batchedUpdates = function(v, m) {
    return v(m);
  }, ze.useFormState = function(v, m, b) {
    return y.H.useFormState(v, m, b);
  }, ze.useFormStatus = function() {
    return y.H.useHostTransitionStatus();
  }, ze.version = "19.3.1", ze;
}
var xb;
function IS() {
  if (xb) return uh.exports;
  xb = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (i) {
        console.error(i);
      }
  }
  return n(), uh.exports = $w(), uh.exports;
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
var Tb;
function Ww() {
  if (Tb) return ho;
  Tb = 1;
  var n = Qw(), i = Dm(), r = IS();
  function o(t) {
    var e = "https://react.dev/errors/" + t;
    if (1 < arguments.length) {
      e += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var a = 2; a < arguments.length; a++)
        e += "&args[]=" + encodeURIComponent(arguments[a]);
    }
    return "Minified React error #" + t + "; visit " + e + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u(t) {
    return !(!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11);
  }
  function f(t) {
    for (var e = t, a = e; a && !a.alternate; )
      e = a, (e.flags & 4098) !== 0 && (t = e.return), a = e.return;
    for (; e.return; ) e = e.return;
    return e.tag === 3 ? t : null;
  }
  function d(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function h(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if (e === null && (t = t.alternate, t !== null && (e = t.memoizedState)), e !== null) return e.dehydrated;
    }
    return null;
  }
  function y(t) {
    if (f(t) !== t)
      throw Error(o(188));
  }
  function g(t) {
    var e = t.alternate;
    if (!e) {
      if (e = f(t), e === null) throw Error(o(188));
      return e !== t ? null : t;
    }
    for (var a = t, s = e; ; ) {
      var l = a.return;
      if (l === null) break;
      var c = l.alternate;
      if (c === null) {
        if (s = l.return, s !== null) {
          a = s;
          continue;
        }
        break;
      }
      if (l.child === c.child) {
        for (c = l.child; c; ) {
          if (c === a) return y(l), t;
          if (c === s) return y(l), e;
          c = c.sibling;
        }
        throw Error(o(188));
      }
      if (a.return !== s.return) a = l, s = c;
      else {
        for (var p = !1, S = l.child; S; ) {
          if (S === a) {
            p = !0, a = l, s = c;
            break;
          }
          if (S === s) {
            p = !0, s = l, a = c;
            break;
          }
          S = S.sibling;
        }
        if (!p) {
          for (S = c.child; S; ) {
            if (S === a) {
              p = !0, a = c, s = l;
              break;
            }
            if (S === s) {
              p = !0, s = c, a = l;
              break;
            }
            S = S.sibling;
          }
          if (!p) throw Error(o(189));
        }
      }
      if (a.alternate !== s) throw Error(o(190));
    }
    if (a.tag !== 3) throw Error(o(188));
    return a.stateNode.current === a ? t : e;
  }
  function v(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null; ) {
      if (e = v(t), e !== null) return e;
      t = t.sibling;
    }
    return null;
  }
  function m(t, e, a, s, l, c) {
    for (; t !== null; ) {
      if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && a(t, s, l, c) || (t.tag !== 22 || t.memoizedState === null) && (e || t.tag !== 5 && t.tag !== 27) && m(
        t.child,
        e,
        a,
        s,
        l,
        c
      ))
        return !0;
      t = t.sibling;
    }
    return !1;
  }
  function b(t) {
    for (t = t.return; t !== null; ) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function T(t) {
    var e = !1;
    for (t = t.return; t !== null && (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27)); )
      t = t.return;
    return e;
  }
  function w(t) {
    var e = [null, null], a = b(t);
    return a === null || A(
      e,
      t,
      a.child,
      { foundSelf: !1 }
    ), e;
  }
  function A(t, e, a, s) {
    for (; a !== null; ) {
      if (a === e) s.foundSelf = !0;
      else if (a.tag === 5 || a.tag === 27 || a.tag === 6) {
        if (s.foundSelf) return t[1] = a, !0;
        t[0] = a;
      } else if ((a.tag !== 22 || a.memoizedState === null) && A(
        t,
        e,
        a.child,
        s
      ))
        return !0;
      a = a.sibling;
    }
    return !1;
  }
  function C(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var O = null, M = null;
  function z(t, e, a) {
    return t === a ? !0 : t === e ? (O = t, !0) : !1;
  }
  function H(t, e, a) {
    return t === a ? (M = t, !1) : t === e ? (M !== null && (O = t), !0) : !1;
  }
  function I(t) {
    if (t === null) return null;
    do
      t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function K(t, e, a) {
    for (var s = 0, l = t; l; l = a(l)) s++;
    l = 0;
    for (var c = e; c; c = a(c)) l++;
    for (; 0 < s - l; ) t = a(t), s--;
    for (; 0 < l - s; ) e = a(e), l--;
    for (; s--; ) {
      if (t === e || e !== null && t === e.alternate)
        return t;
      t = a(t), e = a(e);
    }
    return null;
  }
  var N = Object.assign, j = Symbol.for("react.element"), Q = Symbol.for("react.transitional.element"), nt = Symbol.for("react.portal"), ot = Symbol.for("react.fragment"), it = Symbol.for("react.strict_mode"), vt = Symbol.for("react.profiler"), At = Symbol.for("react.consumer"), at = Symbol.for("react.context"), U = Symbol.for("react.forward_ref"), G = Symbol.for("react.suspense"), F = Symbol.for("react.suspense_list"), Z = Symbol.for("react.memo"), k = Symbol.for("react.lazy"), tt = Symbol.for("react.activity"), ut = Symbol.for("react.legacy_hidden"), yt = Symbol.for("react.memo_cache_sentinel"), D = Symbol.for("react.view_transition"), q = Symbol.for("react.recoverable"), W = Symbol.iterator;
  function et(t) {
    return t === null || typeof t != "object" ? null : (t = W && t[W] || t["@@iterator"], typeof t == "function" ? t : null);
  }
  var ct = Symbol.for("react.client.reference");
  function lt(t) {
    if (t == null) return null;
    if (typeof t == "function")
      return t.$$typeof === ct ? null : t.displayName || t.name || null;
    if (typeof t == "string") return t;
    switch (t) {
      case ot:
        return "Fragment";
      case vt:
        return "Profiler";
      case it:
        return "StrictMode";
      case G:
        return "Suspense";
      case F:
        return "SuspenseList";
      case tt:
        return "Activity";
      case D:
        return "ViewTransition";
    }
    if (typeof t == "object")
      switch (t.$$typeof) {
        case nt:
          return "Portal";
        case at:
          return t.displayName || "Context";
        case At:
          return (t._context.displayName || "Context") + ".Consumer";
        case U:
          var e = t.render;
          return t = t.displayName, t || (t = e.displayName || e.name || "", t = t !== "" ? "ForwardRef(" + t + ")" : "ForwardRef"), t;
        case Z:
          return e = t.displayName || null, e !== null ? e : lt(t.type) || "Memo";
        case k:
          e = t._payload, t = t._init;
          try {
            return lt(t(e));
          } catch {
          }
      }
    return null;
  }
  var Tt = Array.isArray, rt = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, gt = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ut = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, St = [], Ht = -1;
  function ue(t) {
    return { current: t };
  }
  function Ft(t) {
    0 > Ht || (t.current = St[Ht], St[Ht] = null, Ht--);
  }
  function xt(t, e) {
    Ht++, St[Ht] = t.current, t.current = e;
  }
  var Ve = ue(null), Bn = ue(null), Un = ue(null), ca = ue(null);
  function kn(t, e) {
    switch (xt(Un, e), xt(Bn, t), xt(Ve, null), e.nodeType) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? E0(t) : 0;
        break;
      default:
        if (t = e.tagName, e = e.namespaceURI)
          e = E0(e), t = A0(e, t);
        else
          switch (t) {
            case "svg":
              t = 1;
              break;
            case "math":
              t = 2;
              break;
            default:
              t = 0;
          }
    }
    Ft(Ve), xt(Ve, t);
  }
  function Za() {
    Ft(Ve), Ft(Bn), Ft(Un);
  }
  function Ec(t) {
    var e = t.memoizedState;
    e !== null && (Lr._currentValue = e.memoizedState, xt(ca, t)), e = Ve.current;
    var a = A0(e, t.type);
    e !== a && (xt(Bn, t), xt(Ve, a));
  }
  function Bo(t) {
    Bn.current === t && (Ft(Ve), Ft(Bn)), ca.current === t && (Ft(ca), Lr._currentValue = Ut);
  }
  var Ac, Yp;
  function Ri(t) {
    if (Ac === void 0)
      try {
        throw Error();
      } catch (a) {
        var e = a.stack.trim().match(/\n( *(at )?)/);
        Ac = e && e[1] || "", Yp = -1 < a.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < a.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Ac + t + Yp;
  }
  var Cc = !1;
  function wc(t, e) {
    if (!t || Cc) return "";
    Cc = !0;
    var a = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var s = {
        DetermineComponentFrameRoot: function() {
          try {
            if (e) {
              var $ = function() {
                throw Error();
              };
              if (Object.defineProperty($.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct($, []);
                } catch (st) {
                  var V = st;
                }
                Reflect.construct(t, [], $);
              } else {
                try {
                  $.call();
                } catch (st) {
                  V = st;
                }
                $ = !1;
                try {
                  var Y = Object.getOwnPropertyDescriptor(
                    t.prototype,
                    "props"
                  );
                  Object.defineProperty(t.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), $ = !0, new t();
                } finally {
                  $ && (Y !== void 0 ? Object.defineProperty(t.prototype, "props", Y) : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (st) {
                V = st;
              }
              ($ = t()) && typeof $.catch == "function" && $.catch(function() {
              });
            }
          } catch (st) {
            if (st && V && typeof st.stack == "string")
              return [st.stack, V.stack];
          }
          return [null, null];
        }
      };
      s.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var l = Object.getOwnPropertyDescriptor(
        s.DetermineComponentFrameRoot,
        "name"
      );
      l && l.configurable && Object.defineProperty(
        s.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = s.DetermineComponentFrameRoot(), p = c[0], S = c[1];
      if (p && S) {
        var R = p.split(`
`), B = S.split(`
`);
        for (l = s = 0; s < R.length && !R[s].includes("DetermineComponentFrameRoot"); )
          s++;
        for (; l < B.length && !B[l].includes(
          "DetermineComponentFrameRoot"
        ); )
          l++;
        if (s === R.length || l === B.length)
          for (s = R.length - 1, l = B.length - 1; 1 <= s && 0 <= l && R[s] !== B[l]; )
            l--;
        for (; 1 <= s && 0 <= l; s--, l--)
          if (R[s] !== B[l]) {
            if (s !== 1 || l !== 1)
              do
                if (s--, l--, 0 > l || R[s] !== B[l]) {
                  var X = `
` + R[s].replace(" at new ", " at ");
                  return t.displayName && X.includes("<anonymous>") && (X = X.replace("<anonymous>", t.displayName)), X;
                }
              while (1 <= s && 0 <= l);
            break;
          }
      }
    } finally {
      Cc = !1, Error.prepareStackTrace = a;
    }
    return (a = t ? t.displayName || t.name : "") ? Ri(a) : "";
  }
  function Z2(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return Ri(t.type);
      case 16:
        return Ri("Lazy");
      case 13:
        return t.child !== e && e !== null ? Ri("Suspense Fallback") : Ri("Suspense");
      case 19:
        return Ri("SuspenseList");
      case 0:
      case 15:
        return wc(t.type, !1);
      case 11:
        return wc(t.type.render, !1);
      case 1:
        return wc(t.type, !0);
      case 31:
        return Ri("Activity");
      case 30:
        return Ri("ViewTransition");
      default:
        return "";
    }
  }
  function Ip(t) {
    try {
      var e = "", a = null;
      do
        e += Z2(t, a), a = t, t = t.return;
      while (t);
      return e;
    } catch (s) {
      return `
Error generating stack: ` + s.message + `
` + s.stack;
    }
  }
  var Dc = Object.prototype.hasOwnProperty, Rc = n.unstable_scheduleCallback, Mc = n.unstable_cancelCallback, Q2 = n.unstable_shouldYield, J2 = n.unstable_requestPaint, Ze = n.unstable_now, $2 = n.unstable_getCurrentPriorityLevel, Xp = n.unstable_ImmediatePriority, Kp = n.unstable_UserBlockingPriority, Uo = n.unstable_NormalPriority, W2 = n.unstable_LowPriority, Fp = n.unstable_IdlePriority, tA = n.log, eA = n.unstable_setDisableYieldValue, vs = null, Qe = null;
  function Mi(t) {
    if (typeof tA == "function" && eA(t), Qe && typeof Qe.setStrictMode == "function")
      try {
        Qe.setStrictMode(vs, t);
      } catch {
      }
  }
  var Je = Math.clz32 ? Math.clz32 : aA, nA = Math.log, iA = Math.LN2;
  function aA(t) {
    return t >>>= 0, t === 0 ? 32 : 31 - (nA(t) / iA | 0) | 0;
  }
  var ko = 256, Ho = 262144, Po = 4194304;
  function fa(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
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
        return t & -t;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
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
        return t;
    }
  }
  function Go(t, e, a) {
    var s = t.pendingLanes;
    if (s === 0) return 0;
    var l = 0, c = t.suspendedLanes, p = t.pingedLanes;
    t = t.warmLanes;
    var S = s & 134217727;
    return S !== 0 ? (s = S & ~c, s !== 0 ? l = fa(s) : (p &= S, p !== 0 ? l = fa(p) : a || (a = S & ~t, a !== 0 && (l = fa(a))))) : (S = s & ~c, S !== 0 ? l = fa(S) : p !== 0 ? l = fa(p) : a || (a = s & ~t, a !== 0 && (l = fa(a)))), l === 0 ? 0 : e !== 0 && e !== l && (e & c) === 0 && (c = l & -l, a = e & -e, c >= a || c === 32 && (a & 4194048) !== 0) ? e : l;
  }
  function bs(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function Zp(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var a = t.entangledLanes;
    if (a !== 0)
      for (t = t.entanglements, a &= e; 0 < a; ) {
        var s = 31 - Je(a), l = 1 << s;
        e |= t[s], a &= ~l;
      }
    return e;
  }
  function rA(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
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
        return e + 5e3;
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
  function Qp() {
    var t = Po;
    return Po <<= 1, (Po & 62914560) === 0 && (Po = 4194304), t;
  }
  function Oc(t) {
    for (var e = [], a = 0; 31 > a; a++) e.push(t);
    return e;
  }
  function Ss(t, e) {
    t.pendingLanes |= e, e !== 268435456 && (t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0);
  }
  function sA(t, e, a, s, l, c) {
    var p = t.pendingLanes;
    t.pendingLanes = a, t.suspendedLanes = 0, t.pingedLanes = 0, t.warmLanes = 0, t.expiredLanes &= a, t.entangledLanes &= a, t.errorRecoveryDisabledLanes &= a, t.shellSuspendCounter = 0;
    var S = t.entanglements, R = t.expirationTimes, B = t.hiddenUpdates;
    for (a = p & ~a; 0 < a; ) {
      var X = 31 - Je(a), $ = 1 << X;
      S[X] = 0, R[X] = -1;
      var V = B[X];
      if (V !== null)
        for (B[X] = null, X = 0; X < V.length; X++) {
          var Y = V[X];
          Y !== null && (Y.lane &= -536870913);
        }
      a &= ~$;
    }
    s !== 0 && Jp(t, s, 0), c !== 0 && l === 0 && t.tag !== 0 && (t.suspendedLanes |= c & ~(p & ~e));
  }
  function Jp(t, e, a) {
    t.pendingLanes |= e, t.suspendedLanes &= ~e;
    var s = 31 - Je(e);
    t.entangledLanes |= e, t.entanglements[s] = t.entanglements[s] | 1073741824 | a & 261930;
  }
  function $p(t, e) {
    var a = t.entangledLanes |= e;
    for (t = t.entanglements; a; ) {
      var s = 31 - Je(a), l = 1 << s;
      l & e | t[s] & e && (t[s] |= e), a &= ~l;
    }
  }
  function Wp(t, e) {
    var a = e & -e;
    return a = (a & 42) !== 0 ? 1 : _c(a), (a & (t.suspendedLanes | e)) !== 0 ? 0 : a;
  }
  function _c(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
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
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function Nc(t) {
    return t &= -t, 2 < t ? 8 < t ? (t & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function tg() {
    var t = gt.p;
    return t !== 0 ? t : (t = window.event, t === void 0 ? 32 : ob(t.type));
  }
  function eg(t, e) {
    var a = gt.p;
    try {
      return gt.p = t, e();
    } finally {
      gt.p = a;
    }
  }
  var ai = Math.random().toString(36).slice(2), De = "__reactFiber$" + ai, Pe = "__reactProps$" + ai, Qa = "__reactContainer$" + ai, ng = "__reactEvents$" + ai, oA = "__reactListeners$" + ai, lA = "__reactHandles$" + ai, ig = "__reactResources$" + ai, xs = "__reactMarker$" + ai, qo = "__reactLoad$" + ai;
  function Yo(t) {
    delete t[De], delete t[Pe], delete t[oA], delete t[lA];
  }
  function da(t) {
    var e;
    if (e = t[De]) return e;
    for (var a = t.parentNode; a; ) {
      if (e = a[Qa] || a[De]) {
        if (a = e.alternate, e.child !== null || a !== null && a.child !== null)
          for (t = P0(t); t !== null; ) {
            if (a = t[De]) return a;
            t = P0(t);
          }
        return e;
      }
      t = a, a = t.parentNode;
    }
    return null;
  }
  function Ja(t) {
    if (t = t[De] || t[Qa]) {
      var e = t.tag;
      if (e === 5 || e === 6 || e === 13 || e === 31 || e === 26 || e === 27 || e === 3)
        return t;
    }
    return null;
  }
  function Ts(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(o(33));
  }
  function $a(t) {
    var e = t[ig];
    return e || (e = t[ig] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), e;
  }
  function Te(t) {
    t[xs] = !0;
  }
  function ag(t) {
    t[qo] = void 0;
  }
  var rg = /* @__PURE__ */ new Set(), sg = {};
  function ha(t, e) {
    Wa(t, e), Wa(t + "Capture", e);
  }
  function Wa(t, e) {
    for (sg[t] = e, t = 0; t < e.length; t++)
      rg.add(e[t]);
  }
  var uA = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), og = {}, lg = {};
  function cA(t) {
    return Dc.call(lg, t) ? !0 : Dc.call(og, t) ? !1 : uA.test(t) ? lg[t] = !0 : (og[t] = !0, !1);
  }
  var Bt = !1;
  function ug() {
    var t = Bt;
    return Bt = !1, t;
  }
  function Io(t, e, a) {
    if (cA(e))
      if (a === null) t.removeAttribute(e);
      else {
        switch (typeof a) {
          case "undefined":
          case "function":
          case "symbol":
            t.removeAttribute(e);
            return;
          case "boolean":
            var s = e.toLowerCase().slice(0, 5);
            if (s !== "data-" && s !== "aria-") {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, a);
      }
  }
  function Xo(t, e, a) {
    if (a === null) t.removeAttribute(e);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, a);
    }
  }
  function ri(t, e, a, s) {
    if (s === null) t.removeAttribute(a);
    else {
      switch (typeof s) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(a);
          return;
      }
      t.setAttributeNS(e, a, s);
    }
  }
  function $e(t) {
    switch (typeof t) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return t;
      case "object":
        return t;
      default:
        return "";
    }
  }
  function cg(t) {
    var e = t.type;
    return (t = t.nodeName) && t.toLowerCase() === "input" && (e === "checkbox" || e === "radio");
  }
  function fA(t, e, a) {
    var s = Object.getOwnPropertyDescriptor(
      t.constructor.prototype,
      e
    );
    if (!t.hasOwnProperty(e) && typeof s < "u" && typeof s.get == "function" && typeof s.set == "function") {
      var l = s.get, c = s.set;
      return Object.defineProperty(t, e, {
        configurable: !0,
        get: function() {
          return l.call(this);
        },
        set: function(p) {
          a = "" + p, c.call(this, p);
        }
      }), Object.defineProperty(t, e, {
        enumerable: s.enumerable
      }), {
        getValue: function() {
          return a;
        },
        setValue: function(p) {
          a = "" + p;
        },
        stopTracking: function() {
          t._valueTracker = null, delete t[e];
        }
      };
    }
  }
  function zc(t) {
    if (!t._valueTracker) {
      var e = cg(t) ? "checked" : "value";
      t._valueTracker = fA(
        t,
        e,
        "" + t[e]
      );
    }
  }
  function fg(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var a = e.getValue(), s = "";
    return t && (s = cg(t) ? t.checked ? "true" : "false" : t.value), t = s, t !== a ? (e.setValue(t), !0) : !1;
  }
  var dA = /[\n"\\]/g;
  function fn(t) {
    return t.replace(
      dA,
      function(e) {
        return "\\" + e.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function jc(t, e, a, s, l, c, p, S) {
    t.name = "", p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" ? t.type = p : t.removeAttribute("type"), e != null ? p === "number" ? (e === 0 && t.value === "" || t.value != e) && (t.value = "" + $e(e)) : t.value !== "" + $e(e) && (t.value = "" + $e(e)) : p !== "submit" && p !== "reset" || t.removeAttribute("value"), e != null ? p === "number" && t.value == e ? Vc(t, $e(t.value)) : Vc(t, $e(e)) : a != null ? Vc(t, $e(a)) : s != null && t.removeAttribute("value"), l == null && c != null && (t.defaultChecked = !!c), l != null && (t.checked = l && typeof l != "function" && typeof l != "symbol"), S != null && typeof S != "function" && typeof S != "symbol" && typeof S != "boolean" ? t.name = "" + $e(S) : t.removeAttribute("name");
  }
  function dg(t, e, a, s, l, c, p, S) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (t.type = c), e != null || a != null) {
      if (!(c !== "submit" && c !== "reset" || e != null)) {
        zc(t);
        return;
      }
      a = a != null ? "" + $e(a) : "", e = e != null ? "" + $e(e) : a, S || e === t.value || (t.value = e), t.defaultValue = e;
    }
    s = s ?? l, s = typeof s != "function" && typeof s != "symbol" && !!s, t.checked = S ? t.checked : !!s, t.defaultChecked = !!s, p != null && typeof p != "function" && typeof p != "symbol" && typeof p != "boolean" && (t.name = p), zc(t);
  }
  function Vc(t, e) {
    t.defaultValue !== "" + e && (t.defaultValue = "" + e);
  }
  function tr(t, e, a, s) {
    if (t = t.options, e) {
      e = {};
      for (var l = 0; l < a.length; l++)
        e["$" + a[l]] = !0;
      for (a = 0; a < t.length; a++)
        l = e.hasOwnProperty("$" + t[a].value), t[a].selected !== l && (t[a].selected = l), l && s && (t[a].defaultSelected = !0);
    } else {
      for (a = "" + $e(a), e = null, l = 0; l < t.length; l++) {
        if (t[l].value === a) {
          t[l].selected = !0, s && (t[l].defaultSelected = !0);
          return;
        }
        e !== null || t[l].disabled || (e = t[l]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function hg(t, e, a) {
    if (e != null && (e = "" + $e(e), e !== t.value && (t.value = e), a == null)) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = a != null ? "" + $e(a) : "";
  }
  function mg(t, e, a, s) {
    if (e == null) {
      if (s != null) {
        if (a != null) throw Error(o(92));
        if (Tt(s)) {
          if (1 < s.length) throw Error(o(93));
          s = s[0];
        }
        a = s;
      }
      a == null && (a = ""), e = a;
    }
    a = $e(e), t.defaultValue = a, s = t.textContent, s === a && s !== "" && s !== null && (t.value = s), zc(t);
  }
  function er(t, e) {
    if (e) {
      var a = t.firstChild;
      if (a && a === t.lastChild && a.nodeType === 3) {
        a.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var hA = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function pg(t, e, a) {
    var s = e.indexOf("--") === 0;
    a == null || typeof a == "boolean" || a === "" ? s ? t.setProperty(e, "") : e === "float" ? t.cssFloat = "" : t[e] = "" : s ? t.setProperty(e, a) : typeof a != "number" || a === 0 || hA.has(e) ? e === "float" ? t.cssFloat = a : t[e] = ("" + a).trim() : t[e] = a + "px";
  }
  function gg(t, e, a) {
    if (e != null && typeof e != "object")
      throw Error(o(62));
    if (t = t.style, a != null) {
      for (var s in a)
        !a.hasOwnProperty(s) || e != null && e.hasOwnProperty(s) || (s.indexOf("--") === 0 ? t.setProperty(s, "") : s === "float" ? t.cssFloat = "" : t[s] = "", Bt = !0);
      for (var l in e)
        s = e[l], e.hasOwnProperty(l) && a[l] !== s && (pg(t, l, s), Bt = !0);
    } else
      for (var c in e)
        e.hasOwnProperty(c) && pg(t, c, e[c]);
  }
  function Lc(t) {
    if (t.indexOf("-") === -1) return !1;
    switch (t) {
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
  var mA = /* @__PURE__ */ new Map([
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
  ]), pA = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Ko(t) {
    return pA.test("" + t) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : t;
  }
  function Hn() {
  }
  var Bc = null;
  function Uc(t) {
    return t = t.target || t.srcElement || window, t.correspondingUseElement && (t = t.correspondingUseElement), t.nodeType === 3 ? t.parentNode : t;
  }
  var nr = null, ir = null;
  function yg(t) {
    var e = Ja(t);
    if (e && (t = e.stateNode)) {
      var a = t[Pe] || null;
      t: switch (t = e.stateNode, e.type) {
        case "input":
          if (jc(
            t,
            a.value,
            a.defaultValue,
            a.defaultValue,
            a.checked,
            a.defaultChecked,
            a.type,
            a.name
          ), e = a.name, a.type === "radio" && e != null) {
            for (a = t; a.parentNode; ) a = a.parentNode;
            for (a = a.querySelectorAll(
              'input[name="' + fn(
                "" + e
              ) + '"][type="radio"]'
            ), e = 0; e < a.length; e++) {
              var s = a[e];
              if (s !== t && s.form === t.form) {
                var l = s[Pe] || null;
                if (!l) throw Error(o(90));
                jc(
                  s,
                  l.value,
                  l.defaultValue,
                  l.defaultValue,
                  l.checked,
                  l.defaultChecked,
                  l.type,
                  l.name
                );
              }
            }
            for (e = 0; e < a.length; e++)
              s = a[e], s.form === t.form && fg(s);
          }
          break t;
        case "textarea":
          hg(t, a.value, a.defaultValue);
          break t;
        case "select":
          e = a.value, e != null && tr(t, !!a.multiple, e, !1);
      }
    }
  }
  var kc = !1;
  function vg(t, e, a) {
    if (kc) return t(e, a);
    kc = !0;
    try {
      var s = t(e);
      return s;
    } finally {
      if (kc = !1, (nr !== null || ir !== null) && (Kl(), nr && (e = nr, t = ir, ir = nr = null, yg(e), t)))
        for (e = 0; e < t.length; e++) yg(t[e]);
    }
  }
  function Es(t, e) {
    var a = t.stateNode;
    if (a === null) return null;
    var s = a[Pe] || null;
    if (s === null) return null;
    a = s[e];
    t: switch (e) {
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
        (s = !s.disabled) || (t = t.type, s = !(t === "button" || t === "input" || t === "select" || t === "textarea")), t = !s;
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (a && typeof a != "function")
      throw Error(
        o(231, e, typeof a)
      );
    return a;
  }
  var si = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Hc = !1;
  if (si)
    try {
      var As = {};
      Object.defineProperty(As, "passive", {
        get: function() {
          Hc = !0;
        }
      }), window.addEventListener("test", As, As), window.removeEventListener("test", As, As);
    } catch {
      Hc = !1;
    }
  var Oi = null, Pc = null, Fo = null;
  function bg() {
    if (Fo) return Fo;
    var t, e = Pc, a = e.length, s, l = "value" in Oi ? Oi.value : Oi.textContent, c = l.length;
    for (t = 0; t < a && e[t] === l[t]; t++) ;
    var p = a - t;
    for (s = 1; s <= p && e[a - s] === l[c - s]; s++) ;
    return Fo = l.slice(t, 1 < s ? 1 - s : void 0);
  }
  function Zo(t) {
    var e = t.keyCode;
    return "charCode" in t ? (t = t.charCode, t === 0 && e === 13 && (t = 13)) : t = e, t === 10 && (t = 13), 32 <= t || t === 13 ? t : 0;
  }
  function Qo() {
    return !0;
  }
  function Sg() {
    return !1;
  }
  function Le(t) {
    function e(a, s, l, c, p) {
      this._reactName = a, this._targetInst = l, this.type = s, this.nativeEvent = c, this.target = p, this.currentTarget = null;
      for (var S in t)
        t.hasOwnProperty(S) && (a = t[S], this[S] = a ? a(c) : c[S]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Qo : Sg, this.isPropagationStopped = Sg, this;
    }
    return N(e.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var a = this.nativeEvent;
        a && (a.preventDefault ? a.preventDefault() : typeof a.returnValue != "unknown" && (a.returnValue = !1), this.isDefaultPrevented = Qo);
      },
      stopPropagation: function() {
        var a = this.nativeEvent;
        a && (a.stopPropagation ? a.stopPropagation() : typeof a.cancelBubble != "unknown" && (a.cancelBubble = !0), this.isPropagationStopped = Qo);
      },
      persist: function() {
      },
      isPersistent: Qo
    }), e;
  }
  var _i = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(t) {
      return t.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Jo = Le(_i), Cs = N({}, _i, { view: 0, detail: 0 }), gA = Le(Cs), Gc, qc, ws, $o = N({}, Cs, {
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
    getModifierState: Ic,
    button: 0,
    buttons: 0,
    relatedTarget: function(t) {
      return t.relatedTarget === void 0 ? t.fromElement === t.srcElement ? t.toElement : t.fromElement : t.relatedTarget;
    },
    movementX: function(t) {
      return "movementX" in t ? t.movementX : (t !== ws && (ws && t.type === "mousemove" ? (Gc = t.screenX - ws.screenX, qc = t.screenY - ws.screenY) : qc = Gc = 0, ws = t), Gc);
    },
    movementY: function(t) {
      return "movementY" in t ? t.movementY : qc;
    }
  }), xg = Le($o), yA = N({}, $o, { dataTransfer: 0 }), vA = Le(yA), bA = N({}, Cs, { relatedTarget: 0 }), Yc = Le(bA), SA = N({}, _i, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), xA = Le(SA), TA = N({}, _i, {
    clipboardData: function(t) {
      return "clipboardData" in t ? t.clipboardData : window.clipboardData;
    }
  }), EA = Le(TA), AA = N({}, _i, { data: 0 }), Tg = Le(AA), CA = {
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
  }, wA = {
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
  }, DA = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function RA(t) {
    var e = this.nativeEvent;
    return e.getModifierState ? e.getModifierState(t) : (t = DA[t]) ? !!e[t] : !1;
  }
  function Ic() {
    return RA;
  }
  var MA = N({}, Cs, {
    key: function(t) {
      if (t.key) {
        var e = CA[t.key] || t.key;
        if (e !== "Unidentified") return e;
      }
      return t.type === "keypress" ? (t = Zo(t), t === 13 ? "Enter" : String.fromCharCode(t)) : t.type === "keydown" || t.type === "keyup" ? wA[t.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: Ic,
    charCode: function(t) {
      return t.type === "keypress" ? Zo(t) : 0;
    },
    keyCode: function(t) {
      return t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
    },
    which: function(t) {
      return t.type === "keypress" ? Zo(t) : t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
    }
  }), OA = Le(MA), _A = N({}, $o, {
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
  }), Eg = Le(_A), NA = N({}, _i, { submitter: 0 }), zA = Le(NA), jA = N({}, Cs, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: Ic
  }), VA = Le(jA), LA = N({}, _i, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), BA = Le(LA), UA = N({}, $o, {
    deltaX: function(t) {
      return "deltaX" in t ? t.deltaX : "wheelDeltaX" in t ? -t.wheelDeltaX : 0;
    },
    deltaY: function(t) {
      return "deltaY" in t ? t.deltaY : "wheelDeltaY" in t ? -t.wheelDeltaY : "wheelDelta" in t ? -t.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), kA = Le(UA), HA = N({}, _i, {
    newState: 0,
    oldState: 0,
    source: 0
  }), PA = Le(HA), GA = [9, 13, 27, 32], Xc = si && "CompositionEvent" in window, Ds = null;
  si && "documentMode" in document && (Ds = document.documentMode);
  var qA = si && "TextEvent" in window && !Ds, Ag = si && (!Xc || Ds && 8 < Ds && 11 >= Ds), Cg = " ", wg = !1;
  function Dg(t, e) {
    switch (t) {
      case "keyup":
        return GA.indexOf(e.keyCode) !== -1;
      case "keydown":
        return e.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Rg(t) {
    return t = t.detail, typeof t == "object" && "data" in t ? t.data : null;
  }
  var ar = !1;
  function YA(t, e) {
    switch (t) {
      case "compositionend":
        return Rg(e);
      case "keypress":
        return e.which !== 32 ? null : (wg = !0, Cg);
      case "textInput":
        return t = e.data, t === Cg && wg ? null : t;
      default:
        return null;
    }
  }
  function IA(t, e) {
    if (ar)
      return t === "compositionend" || !Xc && Dg(t, e) ? (t = bg(), Fo = Pc = Oi = null, ar = !1, t) : null;
    switch (t) {
      case "paste":
        return null;
      case "keypress":
        if (!(e.ctrlKey || e.altKey || e.metaKey) || e.ctrlKey && e.altKey) {
          if (e.char && 1 < e.char.length)
            return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case "compositionend":
        return Ag && e.locale !== "ko" ? null : e.data;
      default:
        return null;
    }
  }
  var XA = {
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
  function Mg(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === "input" ? !!XA[t.type] : e === "textarea";
  }
  function Og(t, e, a, s) {
    nr ? ir ? ir.push(s) : ir = [s] : nr = s, e = Wl(e, "onChange"), 0 < e.length && (a = new Jo(
      "onChange",
      "change",
      null,
      a,
      s
    ), t.push({ event: a, listeners: e }));
  }
  var Rs = null, Ms = null;
  function KA(t) {
    y0(t, 0);
  }
  function Wo(t) {
    var e = Ts(t);
    if (fg(e)) return t;
  }
  function _g(t, e) {
    if (t === "change") return e;
  }
  var Ng = !1;
  if (si) {
    var Kc;
    if (si) {
      var Fc = "oninput" in document;
      if (!Fc) {
        var zg = document.createElement("div");
        zg.setAttribute("oninput", "return;"), Fc = typeof zg.oninput == "function";
      }
      Kc = Fc;
    } else Kc = !1;
    Ng = Kc && (!document.documentMode || 9 < document.documentMode);
  }
  function jg() {
    Rs && (Rs.detachEvent("onpropertychange", Vg), Ms = Rs = null);
  }
  function Vg(t) {
    if (t.propertyName === "value" && Wo(Ms)) {
      var e = [];
      Og(
        e,
        Ms,
        t,
        Uc(t)
      ), vg(KA, e);
    }
  }
  function FA(t, e, a) {
    t === "focusin" ? (jg(), Rs = e, Ms = a, Rs.attachEvent("onpropertychange", Vg)) : t === "focusout" && jg();
  }
  function ZA(t) {
    if (t === "selectionchange" || t === "keyup" || t === "keydown")
      return Wo(Ms);
  }
  function QA(t, e) {
    if (t === "click") return Wo(e);
  }
  function JA(t, e) {
    if (t === "input" || t === "change")
      return Wo(e);
  }
  function $A(t, e) {
    return t === e && (t !== 0 || 1 / t === 1 / e) || t !== t && e !== e;
  }
  var We = typeof Object.is == "function" ? Object.is : $A;
  function Os(t, e) {
    if (We(t, e)) return !0;
    if (typeof t != "object" || t === null || typeof e != "object" || e === null)
      return !1;
    var a = Object.keys(t), s = Object.keys(e);
    if (a.length !== s.length) return !1;
    for (s = 0; s < a.length; s++) {
      var l = a[s];
      if (!Dc.call(e, l) || !We(t[l], e[l]))
        return !1;
    }
    return !0;
  }
  function Zc(t) {
    if (t = t || (typeof document < "u" ? document : void 0), typeof t > "u") return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function Lg(t) {
    for (; t && t.firstChild; ) t = t.firstChild;
    return t;
  }
  function Bg(t, e) {
    var a = Lg(t);
    t = 0;
    for (var s; a; ) {
      if (a.nodeType === 3) {
        if (s = t + a.textContent.length, t <= e && s >= e)
          return { node: a, offset: e - t };
        t = s;
      }
      t: {
        for (; a; ) {
          if (a.nextSibling) {
            a = a.nextSibling;
            break t;
          }
          a = a.parentNode;
        }
        a = void 0;
      }
      a = Lg(a);
    }
  }
  function Ug(t, e) {
    return t && e ? t === e ? !0 : t && t.nodeType === 3 ? !1 : e && e.nodeType === 3 ? Ug(t, e.parentNode) : "contains" in t ? t.contains(e) : t.compareDocumentPosition ? !!(t.compareDocumentPosition(e) & 16) : !1 : !1;
  }
  function kg(t) {
    t = t != null && t.ownerDocument != null && t.ownerDocument.defaultView != null ? t.ownerDocument.defaultView : window;
    for (var e = Zc(t.document); e instanceof t.HTMLIFrameElement; ) {
      try {
        var a = typeof e.contentWindow.location.href == "string";
      } catch {
        a = !1;
      }
      if (a) t = e.contentWindow;
      else break;
      e = Zc(t.document);
    }
    return e;
  }
  function Qc(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e && (e === "input" && (t.type === "text" || t.type === "search" || t.type === "tel" || t.type === "url" || t.type === "password") || e === "textarea" || t.contentEditable === "true");
  }
  var WA = si && "documentMode" in document && 11 >= document.documentMode, rr = null, Jc = null, _s = null, $c = !1;
  function Hg(t, e, a) {
    var s = a.window === a ? a.document : a.nodeType === 9 ? a : a.ownerDocument;
    $c || rr == null || rr !== Zc(s) || (s = rr, "selectionStart" in s && Qc(s) ? s = { start: s.selectionStart, end: s.selectionEnd } : (s = (s.ownerDocument && s.ownerDocument.defaultView || window).getSelection(), s = {
      anchorNode: s.anchorNode,
      anchorOffset: s.anchorOffset,
      focusNode: s.focusNode,
      focusOffset: s.focusOffset
    }), _s && Os(_s, s) || (_s = s, s = Wl(Jc, "onSelect"), 0 < s.length && (e = new Jo(
      "onSelect",
      "select",
      null,
      e,
      a
    ), t.push({ event: e, listeners: s }), e.target = rr)));
  }
  function ma(t, e) {
    var a = {};
    return a[t.toLowerCase()] = e.toLowerCase(), a["Webkit" + t] = "webkit" + e, a["Moz" + t] = "moz" + e, a;
  }
  var sr = {
    animationend: ma("Animation", "AnimationEnd"),
    animationiteration: ma("Animation", "AnimationIteration"),
    animationstart: ma("Animation", "AnimationStart"),
    transitionrun: ma("Transition", "TransitionRun"),
    transitionstart: ma("Transition", "TransitionStart"),
    transitioncancel: ma("Transition", "TransitionCancel"),
    transitionend: ma("Transition", "TransitionEnd")
  }, Wc = {}, Pg = {};
  si && (Pg = document.createElement("div").style, "AnimationEvent" in window || (delete sr.animationend.animation, delete sr.animationiteration.animation, delete sr.animationstart.animation), "TransitionEvent" in window || delete sr.transitionend.transition);
  function pa(t) {
    if (Wc[t]) return Wc[t];
    if (!sr[t]) return t;
    var e = sr[t], a;
    for (a in e)
      if (e.hasOwnProperty(a) && a in Pg)
        return Wc[t] = e[a];
    return t;
  }
  var Gg = pa("animationend"), qg = pa("animationiteration"), Yg = pa("animationstart"), tC = pa("transitionrun"), eC = pa("transitionstart"), nC = pa("transitioncancel"), Ig = pa("transitionend"), Xg = /* @__PURE__ */ new Map(), tf = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  tf.push("scrollEnd");
  function En(t, e) {
    Xg.set(t, e), ha(e, [t]);
  }
  var iC = 0;
  function oi(t, e) {
    if (t.name != null && t.name !== "auto") return t.name;
    if (e.autoName !== null) return e.autoName;
    t = Dn.identifierPrefix;
    var a = iC++;
    return t = "_" + t + "t_" + a.toString(32) + "_", e.autoName = t;
  }
  function Kg(t) {
    if (t == null || typeof t == "string")
      return t;
    var e = null, a = wr;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var l = t[a[s]];
        if (l != null) {
          if (l === "none") return "none";
          e = e == null ? l : e + (" " + l);
        }
      }
    return e ?? t.default;
  }
  function li(t, e) {
    return t = Kg(t), e = Kg(e), e == null ? t === "auto" ? null : t : e === "auto" ? null : e;
  }
  var tl = typeof reportError == "function" ? reportError : function(t) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var e = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof t == "object" && t !== null && typeof t.message == "string" ? String(t.message) : String(t),
        error: t
      });
      if (!window.dispatchEvent(e)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", t);
      return;
    }
    console.error(t);
  }, dn = [], or = 0, ef = 0;
  function el() {
    for (var t = or, e = ef = or = 0; e < t; ) {
      var a = dn[e];
      dn[e++] = null;
      var s = dn[e];
      dn[e++] = null;
      var l = dn[e];
      dn[e++] = null;
      var c = dn[e];
      if (dn[e++] = null, s !== null && l !== null) {
        var p = s.pending;
        p === null ? l.next = l : (l.next = p.next, p.next = l), s.pending = l;
      }
      c !== 0 && Fg(a, l, c);
    }
  }
  function nl(t, e, a, s) {
    dn[or++] = t, dn[or++] = e, dn[or++] = a, dn[or++] = s, ef |= s, t.lanes |= s, t = t.alternate, t !== null && (t.lanes |= s);
  }
  function nf(t, e, a, s) {
    return nl(t, e, a, s), il(t);
  }
  function ga(t, e) {
    return nl(t, null, null, e), il(t);
  }
  function Fg(t, e, a) {
    t.lanes |= a;
    var s = t.alternate;
    s !== null && (s.lanes |= a);
    for (var l = !1, c = t.return; c !== null; )
      c.childLanes |= a, s = c.alternate, s !== null && (s.childLanes |= a), c.tag === 22 && (t = c.stateNode, t === null || t._visibility & 1 || (l = !0)), t = c, c = c.return;
    return t.tag === 3 ? (c = t.stateNode, l && e !== null && (l = 31 - Je(a), t = c.hiddenUpdates, s = t[l], s === null ? t[l] = [e] : s.push(e), e.lane = a | 536870912), c) : null;
  }
  function il(t) {
    if (50 < Ws)
      throw Ws = 0, Xl = null, Error(o(185));
    for (var e = t.return; e !== null; )
      t = e, e = t.return;
    return t.tag === 3 ? t.stateNode : null;
  }
  var lr = {};
  function aC(t, e, a, s) {
    this.tag = t, this.key = a, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = e, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = s, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ge(t, e, a, s) {
    return new aC(t, e, a, s);
  }
  function af(t) {
    return t = t.prototype, !(!t || !t.isReactComponent);
  }
  function ui(t, e) {
    var a = t.alternate;
    return a === null ? (a = Ge(
      t.tag,
      e,
      t.key,
      t.mode
    ), a.elementType = t.elementType, a.type = t.type, a.stateNode = t.stateNode, a.alternate = t, t.alternate = a) : (a.pendingProps = e, a.type = t.type, a.flags = 0, a.subtreeFlags = 0, a.deletions = null), a.flags = t.flags & 1206910976, a.childLanes = t.childLanes, a.lanes = t.lanes, a.child = t.child, a.memoizedProps = t.memoizedProps, a.memoizedState = t.memoizedState, a.updateQueue = t.updateQueue, e = t.dependencies, a.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }, a.sibling = t.sibling, a.index = t.index, a.ref = t.ref, a.refCleanup = t.refCleanup, a;
  }
  function Zg(t, e) {
    t.flags &= 1206910978;
    var a = t.alternate;
    return a === null ? (t.childLanes = 0, t.lanes = e, t.child = null, t.subtreeFlags = 0, t.memoizedProps = null, t.memoizedState = null, t.updateQueue = null, t.dependencies = null, t.stateNode = null) : (t.childLanes = a.childLanes, t.lanes = a.lanes, t.child = a.child, t.subtreeFlags = 0, t.deletions = null, t.memoizedProps = a.memoizedProps, t.memoizedState = a.memoizedState, t.updateQueue = a.updateQueue, t.type = a.type, e = a.dependencies, t.dependencies = e === null ? null : {
      lanes: e.lanes,
      firstContext: e.firstContext
    }), t;
  }
  function al(t, e, a, s, l, c) {
    var p = 0;
    if (s = t, typeof s == "function") af(s) && (p = 1);
    else if (typeof s == "string")
      p = Nw(
        t,
        a,
        Ve.current
      ) ? 26 : t === "html" || t === "head" || t === "body" ? 27 : 5;
    else
      t: switch (s) {
        case tt:
          return t = Ge(31, a, e, l), t.elementType = tt, t.lanes = c, t;
        case ot:
          return ya(a.children, l, c, e);
        case it:
          p = 8, l |= 24;
          break;
        case vt:
          return t = Ge(12, a, e, l | 2), t.elementType = vt, t.lanes = c, t;
        case G:
          return t = Ge(13, a, e, l), t.elementType = G, t.lanes = c, t;
        case F:
          return t = Ge(19, a, e, l), t.elementType = F, t.lanes = c, t;
        case ut:
        case D:
          return t = l | 32, t = Ge(30, a, e, t), t.elementType = D, t.lanes = c, t.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, t;
        default:
          if (typeof s == "object" && s !== null)
            switch (s.$$typeof) {
              case at:
                p = 10;
                break t;
              case At:
                p = 9;
                break t;
              case U:
                p = 11;
                break t;
              case Z:
                p = 14;
                break t;
              case k:
                p = 16, s = null;
                break t;
            }
          p = 29, a = Error(
            o(130, t === null ? "null" : typeof t, "")
          ), s = null;
      }
    return e = Ge(p, a, e, l), e.elementType = t, e.type = s, e.lanes = c, e;
  }
  function ya(t, e, a, s) {
    return t = Ge(7, t, s, e), t.lanes = a, t;
  }
  function rf(t, e, a) {
    return t = Ge(6, t, null, e), t.lanes = a, t;
  }
  function Qg(t) {
    var e = Ge(18, null, null, 0);
    return e.stateNode = t, e;
  }
  function sf(t, e, a) {
    return e = Ge(
      4,
      t.children !== null ? t.children : [],
      t.key,
      e
    ), e.lanes = a, e.stateNode = {
      containerInfo: t.containerInfo,
      pendingChildren: null,
      implementation: t.implementation
    }, e;
  }
  var Jg = /* @__PURE__ */ new WeakMap();
  function hn(t, e) {
    if (typeof t == "object" && t !== null) {
      var a = Jg.get(t);
      return a !== void 0 ? a : (e = {
        value: t,
        source: e,
        stack: Ip(e)
      }, Jg.set(t, e), e);
    }
    return {
      value: t,
      source: e,
      stack: Ip(e)
    };
  }
  var ur = [], cr = 0, rl = null, Ns = 0, mn = [], pn = 0, Ni = null, Pn = 1, Gn = "";
  function ci(t, e) {
    ur[cr++] = Ns, ur[cr++] = rl, rl = t, Ns = e;
  }
  function $g(t, e, a) {
    mn[pn++] = Pn, mn[pn++] = Gn, mn[pn++] = Ni, Ni = t;
    var s = Pn;
    t = Gn;
    var l = 32 - Je(s) - 1;
    s &= ~(1 << l), a += 1;
    var c = 32 - Je(e) + l;
    if (30 < c) {
      var p = l - l % 5;
      c = (s & (1 << p) - 1).toString(32), s >>= p, l -= p, Pn = 1 << 32 - Je(e) + l | a << l | s, Gn = c + t;
    } else
      Pn = 1 << c | a << l | s, Gn = t;
  }
  function sl(t) {
    t.return !== null && (ci(t, 1), $g(t, 1, 0));
  }
  function of(t) {
    for (; t === rl; )
      rl = ur[--cr], ur[cr] = null, Ns = ur[--cr], ur[cr] = null;
    for (; t === Ni; )
      Ni = mn[--pn], mn[pn] = null, Gn = mn[--pn], mn[pn] = null, Pn = mn[--pn], mn[pn] = null;
  }
  function Wg(t, e) {
    mn[pn++] = Pn, mn[pn++] = Gn, mn[pn++] = Ni, Pn = e.id, Gn = e.overflow, Ni = t;
  }
  var Ee = null, Qt = null, Rt = !1, zi = null, gn = !1, lf = Error(o(519));
  function ji(t) {
    var e = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw zs(hn(e, t)), lf;
  }
  function ty(t) {
    var e = t.stateNode, a = t.type, s = t.memoizedProps;
    switch (e[De] = t, e[Pe] = s, a) {
      case "dialog":
        _t("cancel", e), _t("close", e);
        break;
      case "iframe":
      case "object":
      case "embed":
        _t("load", e);
        break;
      case "video":
      case "audio":
        for (a = 0; a < eo.length; a++)
          _t(eo[a], e);
        break;
      case "source":
        _t("error", e);
        break;
      case "img":
      case "image":
      case "link":
        _t("error", e), _t("load", e);
        break;
      case "details":
        _t("toggle", e);
        break;
      case "input":
        _t("invalid", e), dg(
          e,
          s.value,
          s.defaultValue,
          s.checked,
          s.defaultChecked,
          s.type,
          s.name,
          !0
        );
        break;
      case "select":
        _t("invalid", e);
        break;
      case "textarea":
        _t("invalid", e), mg(e, s.value, s.defaultValue, s.children);
    }
    a = s.children, typeof a != "string" && typeof a != "number" && typeof a != "bigint" || e.textContent === "" + a || s.suppressHydrationWarning === !0 || x0(e.textContent, a) ? (s.popover != null && (_t("beforetoggle", e), _t("toggle", e)), s.onScroll != null && _t("scroll", e), s.onScrollEnd != null && _t("scrollend", e), s.onClick != null && (e.onclick = Hn), e = !0) : e = !1, e || ji(t, !0);
  }
  function ol(t) {
    for (Ee = t.return; Ee; )
      switch (Ee.tag) {
        case 5:
        case 31:
        case 13:
          gn = !1;
          return;
        case 27:
        case 3:
          gn = !0;
          return;
        default:
          Ee = Ee.return;
      }
  }
  function fr(t) {
    if (t !== Ee) return !1;
    if (!Rt) return ol(t), Rt = !0, !1;
    var e = t.tag, a;
    if ((a = e !== 3 && e !== 27) && ((a = e === 5) && (a = t.type, a = !(a !== "form" && a !== "button") || Ud(t.type, t.memoizedProps)), a = !a), a && Qt && ji(t), ol(t), e === 13) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(o(317));
      Qt = H0(t);
    } else if (e === 31) {
      if (t = t.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(o(317));
      Qt = H0(t);
    } else
      e === 27 ? (e = Qt, Qi(t.type) ? (t = Kd, Kd = null, Qt = t) : Qt = e) : Qt = Ee ? vn(t.stateNode.nextSibling) : null;
    return !0;
  }
  function va() {
    Qt = Ee = null, Rt = !1;
  }
  function uf() {
    var t = zi;
    return t !== null && (Ie === null ? Ie = t : Ie.push.apply(
      Ie,
      t
    ), zi = null), t;
  }
  function zs(t) {
    zi === null ? zi = [t] : zi.push(t);
  }
  var cf = ue(null), ba = null, fi = null;
  function Vi(t, e, a) {
    xt(cf, e._currentValue), e._currentValue = a;
  }
  function di(t) {
    t._currentValue = cf.current, Ft(cf);
  }
  function ll(t, e, a) {
    for (; t !== null; ) {
      var s = t.alternate;
      if ((t.childLanes & e) !== e ? (t.childLanes |= e, s !== null && (s.childLanes |= e)) : s !== null && (s.childLanes & e) !== e && (s.childLanes |= e), t === a) break;
      t = t.return;
    }
  }
  function ff(t, e, a, s) {
    var l = t.child;
    for (l !== null && (l.return = t); l !== null; ) {
      var c = l.dependencies;
      if (c !== null) {
        var p = l.child;
        c = c.firstContext;
        t: for (; c !== null; ) {
          var S = c;
          c = l;
          for (var R = 0; R < e.length; R++)
            if (S.context === e[R]) {
              c.lanes |= a, S = c.alternate, S !== null && (S.lanes |= a), ll(
                c.return,
                a,
                t
              ), s || (p = null);
              break t;
            }
          c = S.next;
        }
      } else if (l.tag === 18) {
        if (p = l.return, p === null) throw Error(o(341));
        p.lanes |= a, c = p.alternate, c !== null && (c.lanes |= a), ll(p, a, t), p = null;
      } else
        l.tag === 13 && l.memoizedState !== null && l.memoizedState.dehydrated === null ? (l.lanes |= a, p = l.alternate, p !== null && (p.lanes |= a), ll(
          l.return,
          a,
          t
        ), p = l.child, p = p !== null ? p.sibling : null) : p = l.child;
      if (p !== null) p.return = l;
      else
        for (p = l; p !== null; ) {
          if (p === t) {
            p = null;
            break;
          }
          if (l = p.sibling, l !== null) {
            l.return = p.return, p = l;
            break;
          }
          p = p.return;
        }
      l = p;
    }
  }
  function Sa(t, e, a, s) {
    t = null;
    for (var l = e, c = !1; l !== null; ) {
      if (!c) {
        if ((l.flags & 524288) !== 0) c = !0;
        else if ((l.flags & 262144) !== 0) break;
      }
      if (l.tag === 10) {
        var p = l.alternate;
        if (p === null) throw Error(o(387));
        if (p = p.memoizedProps, p !== null) {
          var S = l.type;
          We(l.pendingProps.value, p.value) || (t !== null ? t.push(S) : t = [S]);
        }
      } else if (l === ca.current) {
        if (p = l.alternate, p === null) throw Error(o(387));
        p.memoizedState.memoizedState !== l.memoizedState.memoizedState && (t !== null ? t.push(Lr) : t = [Lr]);
      }
      l = l.return;
    }
    return t !== null && ff(
      e,
      t,
      a,
      s
    ), e.flags |= 262144, t !== null;
  }
  function ul(t) {
    for (t = t.firstContext; t !== null; ) {
      if (!We(
        t.context._currentValue,
        t.memoizedValue
      ))
        return !0;
      t = t.next;
    }
    return !1;
  }
  function xa(t) {
    ba = t, fi = null, t = t.dependencies, t !== null && (t.firstContext = null);
  }
  function Re(t) {
    return ey(ba, t);
  }
  function cl(t, e) {
    return ba === null && xa(t), ey(t, e);
  }
  function ey(t, e) {
    var a = e._currentValue;
    if (e = { context: e, memoizedValue: a, next: null }, fi === null) {
      if (t === null) throw Error(o(308));
      fi = e, t.dependencies = { lanes: 0, firstContext: e }, t.flags |= 524288;
    } else fi = fi.next = e;
    return a;
  }
  var rC = typeof AbortController < "u" ? AbortController : function() {
    var t = [], e = this.signal = {
      aborted: !1,
      addEventListener: function(a, s) {
        t.push(s);
      }
    };
    this.abort = function() {
      e.aborted = !0, t.forEach(function(a) {
        return a();
      });
    };
  }, sC = n.unstable_scheduleCallback, oC = n.unstable_NormalPriority, ce = {
    $$typeof: at,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function df() {
    return {
      controller: new rC(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function js(t) {
    t.refCount--, t.refCount === 0 && sC(oC, function() {
      t.controller.abort();
    });
  }
  function ny(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var a = t.transitionTypes;
      for (a === null && (a = t.transitionTypes = []), t = 0; t < e.length; t++) {
        var s = e[t];
        a.indexOf(s) === -1 && a.push(s);
      }
    }
  }
  var Vs = null;
  function lC(t) {
    var e = t.transitionTypes;
    return t.transitionTypes = null, e;
  }
  var Ls = null, hf = 0, Ta = 0, dr = null;
  function uC(t, e) {
    if (Ls === null) {
      var a = Ls = [];
      hf = 0, Ta = Md(), dr = {
        status: "pending",
        value: void 0,
        then: function(s) {
          a.push(s);
        }
      };
    }
    return hf++, e.then(iy, iy), e;
  }
  function iy() {
    if (--hf === 0 && (Vs = null, Ls !== null)) {
      dr !== null && (dr.status = "fulfilled");
      var t = Ls;
      Ls = null, Ta = 0, dr = null;
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function cC(t, e) {
    var a = [], s = {
      status: "pending",
      value: null,
      reason: null,
      then: function(l) {
        a.push(l);
      }
    };
    return t.then(
      function() {
        s.status = "fulfilled", s.value = e;
        for (var l = 0; l < a.length; l++) (0, a[l])(e);
      },
      function(l) {
        for (s.status = "rejected", s.reason = l, l = 0; l < a.length; l++)
          (0, a[l])(void 0);
      }
    ), s;
  }
  var ay = rt.S;
  rt.S = function(t, e) {
    if (Qv = Ze(), typeof e == "object" && e !== null && typeof e.then == "function" && uC(t, e), Vs !== null)
      for (var a = Or; a !== null; )
        ny(a, Vs), a = a.next;
    if (a = t.types, a !== null) {
      for (var s = Or; s !== null; )
        ny(s, a), s = s.next;
      if (Ta !== 0) {
        s = Vs, s === null && (s = Vs = []);
        for (var l = 0; l < a.length; l++) {
          var c = a[l];
          s.indexOf(c) === -1 && s.push(c);
        }
      }
    }
    ay !== null && ay(t, e);
  };
  var Ea = ue(null);
  function mf() {
    var t = Ea.current;
    return t !== null ? t : Zt.pooledCache;
  }
  function fl(t, e) {
    e === null ? xt(Ea, Ea.current) : xt(Ea, e.pool);
  }
  function ry() {
    var t = mf();
    return t === null ? null : { parent: ce._currentValue, pool: t };
  }
  var hr = Error(o(460)), pf = Error(o(474)), dl = Error(o(542)), hl = { then: function() {
  } };
  function sy(t) {
    return t = t.status, t === "fulfilled" || t === "rejected";
  }
  function oy(t, e, a) {
    switch (a = t[a], a === void 0 ? t.push(e) : a !== e && (e.then(Hn, Hn), e = a), e.status) {
      case "fulfilled":
        return e.value;
      case "rejected":
        throw t = e.reason, uy(t), t === void 0 && !("reason" in e) ? Error(o(600)) : t;
      default:
        if (typeof e.status == "string") e.then(Hn, Hn);
        else {
          if (t = Zt, t !== null && 100 < t.shellSuspendCounter)
            throw Error(o(482));
          t = e, t.status = "pending", t.then(
            function(s) {
              if (e.status === "pending") {
                var l = e;
                l.status = "fulfilled", l.value = s;
              }
            },
            function(s) {
              if (e.status === "pending") {
                var l = e;
                l.status = "rejected", l.reason = s;
              }
            }
          );
        }
        switch (e.status) {
          case "fulfilled":
            return e.value;
          case "rejected":
            throw t = e.reason, uy(t), t;
        }
        throw Ca = e, hr;
    }
  }
  function Aa(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (a) {
      throw a !== null && typeof a == "object" && typeof a.then == "function" ? (Ca = a, hr) : a;
    }
  }
  var Ca = null;
  function ly() {
    if (Ca === null) throw Error(o(459));
    var t = Ca;
    return Ca = null, t;
  }
  function uy(t) {
    if (t === hr || t === dl)
      throw Error(o(483));
  }
  var mr = null, Bs = 0;
  function ml(t) {
    var e = Bs;
    return Bs += 1, mr === null && (mr = []), oy(mr, t, e);
  }
  function Li(t, e) {
    e = e.props.ref, t.ref = e !== void 0 ? e : null;
  }
  function pl(t, e) {
    throw e.$$typeof === j ? Error(o(525)) : (t = Object.prototype.toString.call(e), Error(
      o(
        31,
        t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t
      )
    ));
  }
  function cy(t) {
    function e(L, _) {
      if (t) {
        var P = L.deletions;
        P === null ? (L.deletions = [_], L.flags |= 16) : P.push(_);
      }
    }
    function a(L, _) {
      if (!t) return null;
      for (; _ !== null; )
        e(L, _), _ = _.sibling;
      return null;
    }
    function s(L) {
      for (var _ = /* @__PURE__ */ new Map(); L !== null; )
        L.key === null ? _.set(L.index, L) : _.set(L.key, L), L = L.sibling;
      return _;
    }
    function l(L, _) {
      return L = ui(L, _), L.index = 0, L.sibling = null, L;
    }
    function c(L, _, P) {
      return L.index = P, t ? (P = L.alternate, P !== null ? (P = P.index, P < _ ? (L.flags |= 2, _) : P) : (L.flags |= 134217730, _)) : (L.flags |= 1048576, _);
    }
    function p(L) {
      return t && L.alternate === null && (L.flags |= 134217730), L;
    }
    function S(L, _, P, J) {
      return _ === null || _.tag !== 6 ? (_ = rf(P, L.mode, J), _.return = L, _) : (_ = l(_, P), _.return = L, _);
    }
    function R(L, _, P, J) {
      var ft = P.type;
      return ft === ot ? (L = X(
        L,
        _,
        P.props.children,
        J,
        P.key
      ), Li(L, P), L) : _ !== null && (_.elementType === ft || typeof ft == "object" && ft !== null && ft.$$typeof === k && Aa(ft) === _.type) ? (_ = l(_, P.props), Li(_, P), _.return = L, _) : (_ = al(
        P.type,
        P.key,
        P.props,
        null,
        L.mode,
        J
      ), Li(_, P), _.return = L, _);
    }
    function B(L, _, P, J) {
      return _ === null || _.tag !== 4 || _.stateNode.containerInfo !== P.containerInfo || _.stateNode.implementation !== P.implementation ? (_ = sf(P, L.mode, J), _.return = L, _) : (_ = l(_, P.children || []), _.return = L, _);
    }
    function X(L, _, P, J, ft) {
      return _ === null || _.tag !== 7 ? (_ = ya(
        P,
        L.mode,
        J,
        ft
      ), _.return = L, _) : (_ = l(_, P), _.return = L, _);
    }
    function $(L, _, P) {
      if (typeof _ == "string" && _ !== "" || typeof _ == "number" || typeof _ == "bigint")
        return _ = rf(
          "" + _,
          L.mode,
          P
        ), _.return = L, _;
      if (typeof _ == "object" && _ !== null) {
        switch (_.$$typeof) {
          case Q:
            return P = al(
              _.type,
              _.key,
              _.props,
              null,
              L.mode,
              P
            ), Li(P, _), P.return = L, P;
          case nt:
            return _ = sf(
              _,
              L.mode,
              P
            ), _.return = L, _;
          case k:
            return _ = Aa(_), $(L, _, P);
        }
        if (Tt(_) || et(_))
          return _ = ya(
            _,
            L.mode,
            P,
            null
          ), _.return = L, _;
        if (typeof _.then == "function")
          return $(L, ml(_), P);
        if (_.$$typeof === at)
          return $(
            L,
            cl(L, _),
            P
          );
        pl(L, _);
      }
      return null;
    }
    function V(L, _, P, J) {
      var ft = _ !== null ? _.key : null;
      if (typeof P == "string" && P !== "" || typeof P == "number" || typeof P == "bigint")
        return ft !== null ? null : S(L, _, "" + P, J);
      if (typeof P == "object" && P !== null) {
        switch (P.$$typeof) {
          case Q:
            return P.key === ft ? R(L, _, P, J) : null;
          case nt:
            return P.key === ft ? B(L, _, P, J) : null;
          case k:
            return P = Aa(P), V(L, _, P, J);
        }
        if (Tt(P) || et(P))
          return ft !== null ? null : X(L, _, P, J, null);
        if (typeof P.then == "function")
          return V(
            L,
            _,
            ml(P),
            J
          );
        if (P.$$typeof === at)
          return V(
            L,
            _,
            cl(L, P),
            J
          );
        pl(L, P);
      }
      return null;
    }
    function Y(L, _, P, J, ft) {
      if (typeof J == "string" && J !== "" || typeof J == "number" || typeof J == "bigint")
        return L = L.get(P) || null, S(_, L, "" + J, ft);
      if (typeof J == "object" && J !== null) {
        switch (J.$$typeof) {
          case Q:
            return L = L.get(
              J.key === null ? P : J.key
            ) || null, R(_, L, J, ft);
          case nt:
            return L = L.get(
              J.key === null ? P : J.key
            ) || null, B(_, L, J, ft);
          case k:
            return J = Aa(J), Y(
              L,
              _,
              P,
              J,
              ft
            );
        }
        if (Tt(J) || et(J))
          return L = L.get(P) || null, X(_, L, J, ft, null);
        if (typeof J.then == "function")
          return Y(
            L,
            _,
            P,
            ml(J),
            ft
          );
        if (J.$$typeof === at)
          return Y(
            L,
            _,
            P,
            cl(_, J),
            ft
          );
        pl(_, J);
      }
      return null;
    }
    function st(L, _, P, J) {
      for (var ft = null, zt = null, bt = _, Et = _ = 0, he = null; bt !== null && Et < P.length; Et++) {
        bt.index > Et ? (he = bt, bt = null) : he = bt.sibling;
        var jt = V(
          L,
          bt,
          P[Et],
          J
        );
        if (jt === null) {
          bt === null && (bt = he);
          break;
        }
        t && bt && jt.alternate === null && e(L, bt), _ = c(jt, _, Et), zt === null ? ft = jt : zt.sibling = jt, zt = jt, bt = he;
      }
      if (Et === P.length)
        return a(L, bt), Rt && ci(L, Et), ft;
      if (bt === null) {
        for (; Et < P.length; Et++)
          bt = $(L, P[Et], J), bt !== null && (_ = c(
            bt,
            _,
            Et
          ), zt === null ? ft = bt : zt.sibling = bt, zt = bt);
        return Rt && ci(L, Et), ft;
      }
      for (bt = s(bt); Et < P.length; Et++)
        he = Y(
          bt,
          L,
          Et,
          P[Et],
          J
        ), he !== null && (t && (jt = he.alternate, jt !== null && bt.delete(jt.key === null ? Et : jt.key)), _ = c(
          he,
          _,
          Et
        ), zt === null ? ft = he : zt.sibling = he, zt = he);
      return t && bt.forEach(function(ea) {
        return e(L, ea);
      }), Rt && ci(L, Et), ft;
    }
    function pt(L, _, P, J) {
      if (P == null) throw Error(o(151));
      for (var ft = null, zt = null, bt = _, Et = _ = 0, he = null, jt = P.next(); bt !== null && !jt.done; Et++, jt = P.next()) {
        bt.index > Et ? (he = bt, bt = null) : he = bt.sibling;
        var ea = V(L, bt, jt.value, J);
        if (ea === null) {
          bt === null && (bt = he);
          break;
        }
        t && bt && ea.alternate === null && e(L, bt), _ = c(ea, _, Et), zt === null ? ft = ea : zt.sibling = ea, zt = ea, bt = he;
      }
      if (jt.done)
        return a(L, bt), Rt && ci(L, Et), ft;
      if (bt === null) {
        for (; !jt.done; Et++, jt = P.next())
          jt = $(L, jt.value, J), jt !== null && (_ = c(jt, _, Et), zt === null ? ft = jt : zt.sibling = jt, zt = jt);
        return Rt && ci(L, Et), ft;
      }
      for (bt = s(bt); !jt.done; Et++, jt = P.next())
        jt = Y(bt, L, Et, jt.value, J), jt !== null && (t && (he = jt.alternate, he !== null && bt.delete(
          he.key === null ? Et : he.key
        )), _ = c(jt, _, Et), zt === null ? ft = jt : zt.sibling = jt, zt = jt);
      return t && bt.forEach(function(Yw) {
        return e(L, Yw);
      }), Rt && ci(L, Et), ft;
    }
    function Dt(L, _, P, J) {
      if (typeof P == "object" && P !== null && P.type === ot && P.key === null && P.props.ref === void 0 && (P = P.props.children), typeof P == "object" && P !== null) {
        switch (P.$$typeof) {
          case Q:
            t: {
              for (var ft = P.key; _ !== null; ) {
                if (_.key === ft) {
                  if (ft = P.type, ft === ot) {
                    if (_.tag === 7) {
                      a(
                        L,
                        _.sibling
                      ), J = l(
                        _,
                        P.props.children
                      ), Li(J, P), J.return = L, L = J;
                      break t;
                    }
                  } else if (_.elementType === ft || typeof ft == "object" && ft !== null && ft.$$typeof === k && Aa(ft) === _.type) {
                    a(
                      L,
                      _.sibling
                    ), J = l(_, P.props), Li(J, P), J.return = L, L = J;
                    break t;
                  }
                  a(L, _);
                  break;
                } else e(L, _);
                _ = _.sibling;
              }
              P.type === ot ? (J = ya(
                P.props.children,
                L.mode,
                J,
                P.key
              ), Li(J, P), J.return = L, L = J) : (J = al(
                P.type,
                P.key,
                P.props,
                null,
                L.mode,
                J
              ), Li(J, P), J.return = L, L = J);
            }
            return p(L);
          case nt:
            t: {
              for (ft = P.key; _ !== null; ) {
                if (_.key === ft)
                  if (_.tag === 4 && _.stateNode.containerInfo === P.containerInfo && _.stateNode.implementation === P.implementation) {
                    a(
                      L,
                      _.sibling
                    ), J = l(_, P.children || []), J.return = L, L = J;
                    break t;
                  } else {
                    a(L, _);
                    break;
                  }
                else e(L, _);
                _ = _.sibling;
              }
              J = sf(P, L.mode, J), J.return = L, L = J;
            }
            return p(L);
          case k:
            return P = Aa(P), Dt(
              L,
              _,
              P,
              J
            );
        }
        if (Tt(P))
          return st(
            L,
            _,
            P,
            J
          );
        if (et(P)) {
          if (ft = et(P), typeof ft != "function") throw Error(o(150));
          return P = ft.call(P), pt(
            L,
            _,
            P,
            J
          );
        }
        if (typeof P.then == "function")
          return Dt(
            L,
            _,
            ml(P),
            J
          );
        if (P.$$typeof === at)
          return Dt(
            L,
            _,
            cl(L, P),
            J
          );
        pl(L, P);
      }
      return typeof P == "string" && P !== "" || typeof P == "number" || typeof P == "bigint" ? (P = "" + P, _ !== null && _.tag === 6 ? (a(L, _.sibling), J = l(_, P), J.return = L, L = J) : (a(L, _), J = rf(P, L.mode, J), J.return = L, L = J), p(L)) : a(L, _);
    }
    return function(L, _, P, J) {
      try {
        Bs = 0;
        var ft = Dt(
          L,
          _,
          P,
          J
        );
        return mr = null, ft;
      } catch (bt) {
        if (bt === hr || bt === dl) throw bt;
        var zt = Ge(29, bt, null, L.mode);
        return zt.lanes = J, zt.return = L, zt;
      } finally {
      }
    };
  }
  var wa = cy(!0), fy = cy(!1), Bi = !1;
  function gf(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function yf(t, e) {
    t = t.updateQueue, e.updateQueue === t && (e.updateQueue = {
      baseState: t.baseState,
      firstBaseUpdate: t.firstBaseUpdate,
      lastBaseUpdate: t.lastBaseUpdate,
      shared: t.shared,
      callbacks: null
    });
  }
  function Ui(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function ki(t, e, a) {
    var s = t.updateQueue;
    if (s === null) return null;
    if (s = s.shared, (kt & 2) !== 0) {
      var l = s.pending;
      return l === null ? e.next = e : (e.next = l.next, l.next = e), s.pending = e, e = il(t), Fg(t, null, a), e;
    }
    return nl(t, s, e, a), il(t);
  }
  function Us(t, e, a) {
    if (e = e.updateQueue, e !== null && (e = e.shared, (a & 4194048) !== 0)) {
      var s = e.lanes;
      s &= t.pendingLanes, a |= s, e.lanes = a, $p(t, a);
    }
  }
  function vf(t, e) {
    var a = t.updateQueue, s = t.alternate;
    if (s !== null && (s = s.updateQueue, a === s)) {
      var l = null, c = null;
      if (a = a.firstBaseUpdate, a !== null) {
        do {
          var p = {
            lane: a.lane,
            tag: a.tag,
            payload: a.payload,
            callback: null,
            next: null
          };
          c === null ? l = c = p : c = c.next = p, a = a.next;
        } while (a !== null);
        c === null ? l = c = e : c = c.next = e;
      } else l = c = e;
      a = {
        baseState: s.baseState,
        firstBaseUpdate: l,
        lastBaseUpdate: c,
        shared: s.shared,
        callbacks: s.callbacks
      }, t.updateQueue = a;
      return;
    }
    t = a.lastBaseUpdate, t === null ? a.firstBaseUpdate = e : t.next = e, a.lastBaseUpdate = e;
  }
  var bf = !1;
  function ks() {
    if (bf) {
      var t = dr;
      if (t !== null) throw t;
    }
  }
  function Hs(t, e, a, s) {
    bf = !1;
    var l = t.updateQueue;
    Bi = !1;
    var c = l.firstBaseUpdate, p = l.lastBaseUpdate, S = l.shared.pending;
    if (S !== null) {
      l.shared.pending = null;
      var R = S, B = R.next;
      R.next = null, p === null ? c = B : p.next = B, p = R;
      var X = t.alternate;
      X !== null && (X = X.updateQueue, S = X.lastBaseUpdate, S !== p && (S === null ? X.firstBaseUpdate = B : S.next = B, X.lastBaseUpdate = R));
    }
    if (c !== null) {
      var $ = l.baseState;
      p = 0, X = B = R = null, S = c;
      do {
        var V = S.lane & -536870913, Y = V !== S.lane;
        if (Y ? (Nt & V) === V : (s & V) === V) {
          V !== 0 && V === Ta && (bf = !0), X !== null && (X = X.next = {
            lane: 0,
            tag: S.tag,
            payload: S.payload,
            callback: null,
            next: null
          });
          t: {
            var st = t, pt = S;
            V = e;
            var Dt = a;
            switch (pt.tag) {
              case 1:
                if (st = pt.payload, typeof st == "function") {
                  $ = st.call(Dt, $, V);
                  break t;
                }
                $ = st;
                break t;
              case 3:
                st.flags = st.flags & -65537 | 128;
              case 0:
                if (st = pt.payload, V = typeof st == "function" ? st.call(Dt, $, V) : st, V == null) break t;
                $ = N({}, $, V);
                break t;
              case 2:
                Bi = !0;
            }
          }
          V = S.callback, V !== null && (t.flags |= 64, Y && (t.flags |= 8192), Y = l.callbacks, Y === null ? l.callbacks = [V] : Y.push(V));
        } else
          Y = {
            lane: V,
            tag: S.tag,
            payload: S.payload,
            callback: S.callback,
            next: null
          }, X === null ? (B = X = Y, R = $) : X = X.next = Y, p |= V;
        if (S = S.next, S === null) {
          if (S = l.shared.pending, S === null)
            break;
          Y = S, S = Y.next, Y.next = null, l.lastBaseUpdate = Y, l.shared.pending = null;
        }
      } while (!0);
      X === null && (R = $), l.baseState = R, l.firstBaseUpdate = B, l.lastBaseUpdate = X, c === null && (l.shared.lanes = 0), Xi |= p, t.lanes = p, t.memoizedState = $;
    }
  }
  function dy(t, e) {
    if (typeof t != "function")
      throw Error(o(191, t));
    t.call(e);
  }
  function hy(t, e) {
    var a = t.callbacks;
    if (a !== null)
      for (t.callbacks = null, t = 0; t < a.length; t++)
        dy(a[t], e);
  }
  var Hi = ue(null), gl = ue(0);
  function my(t, e) {
    t = yi, xt(gl, t), xt(Hi, e), yi = t | e.baseLanes;
  }
  function Sf() {
    xt(gl, yi), xt(Hi, Hi.current);
  }
  function xf() {
    yi = gl.current, Ft(Hi), Ft(gl);
  }
  var Me = ue(null), je = null;
  function Pi(t) {
    var e = t.alternate;
    xt(Oe, Oe.current & 1), xt(Me, t), je === null && (e === null || Hi.current !== null || e.memoizedState !== null) && (je = t);
  }
  function Tf(t) {
    xt(Oe, Oe.current), xt(Me, t), je === null && (je = t);
  }
  function py(t) {
    t.tag === 22 ? (xt(Oe, Oe.current), xt(Me, t), je === null && (je = t)) : Gi();
  }
  function Gi() {
    xt(Oe, Oe.current), xt(Me, Me.current);
  }
  function tn(t) {
    Ft(Me), je === t && (je = null), Ft(Oe);
  }
  var Oe = ue(0);
  function Ps(t, e) {
    xt(Me, Me.current), xt(Oe, e);
  }
  function Ef(t) {
    Ft(Oe), Ft(Me), je === t && (je = null);
  }
  function yl(t) {
    for (var e = t; e !== null; ) {
      if (e.tag === 13) {
        var a = e.memoizedState;
        if (a !== null && (a = a.dehydrated, a === null || Id(a) || Xd(a)))
          return e;
      } else if (e.tag === 19 && e.memoizedProps.revealOrder !== "independent") {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    return null;
  }
  var hi = 0, wt = null, It = null, fe = null, vl = !1, pr = !1, Da = !1, bl = 0, Gs = 0, gr = null, fC = 0;
  function ae() {
    throw Error(o(321));
  }
  function Af(t, e) {
    if (e === null) return !1;
    for (var a = 0; a < e.length && a < t.length; a++)
      if (!We(t[a], e[a])) return !1;
    return !0;
  }
  function Cf(t, e, a, s, l, c) {
    return hi = c, wt = e, e.memoizedState = null, e.updateQueue = null, e.lanes = 0, rt.H = t === null || t.memoizedState === null ? $y : Wy, Da = !1, c = a(s, l), Da = !1, pr && (c = yy(
      e,
      a,
      s,
      l
    )), gy(t), c;
  }
  function gy(t) {
    rt.H = wl;
    var e = It !== null && It.next !== null;
    if (hi = 0, fe = It = wt = null, vl = !1, Gs = 0, gr = null, e) throw Error(o(300));
    t === null || de || (t = t.dependencies, t !== null && ul(t) && (de = !0));
  }
  function yy(t, e, a, s) {
    wt = t;
    var l = 0;
    do {
      if (pr && (gr = null), Gs = 0, pr = !1, 25 <= l) throw Error(o(301));
      if (l += 1, fe = It = null, t.updateQueue != null) {
        var c = t.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      rt.H = bC, c = e(a, s);
    } while (pr);
    return c;
  }
  function dC() {
    var t = rt.H, e = t.useState()[0];
    return e = typeof e.then == "function" ? qs(e) : e, t = t.useState()[0], (It !== null ? It.memoizedState : null) !== t && (wt.flags |= 1024), e;
  }
  function wf() {
    var t = bl !== 0;
    return bl = 0, t;
  }
  function Df(t, e, a) {
    e.updateQueue = t.updateQueue, e.flags &= -2053, t.lanes &= ~a;
  }
  function Rf(t) {
    if (vl) {
      for (t = t.memoizedState; t !== null; ) {
        var e = t.queue;
        e !== null && (e.pending = null), t = t.next;
      }
      vl = !1;
    }
    hi = 0, fe = It = wt = null, pr = !1, Gs = bl = 0, gr = null;
  }
  function Be() {
    var t = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return fe === null ? wt.memoizedState = fe = t : fe = fe.next = t, fe;
  }
  function oe() {
    if (It === null) {
      var t = wt.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = It.next;
    var e = fe === null ? wt.memoizedState : fe.next;
    if (e !== null)
      fe = e, It = t;
    else {
      if (t === null)
        throw wt.alternate === null ? Error(o(467)) : Error(o(310));
      It = t, t = {
        memoizedState: It.memoizedState,
        baseState: It.baseState,
        baseQueue: It.baseQueue,
        queue: It.queue,
        next: null
      }, fe === null ? wt.memoizedState = fe = t : fe = fe.next = t;
    }
    return fe;
  }
  function Sl() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function qs(t) {
    var e = Gs;
    return Gs += 1, gr === null && (gr = []), t = oy(gr, t, e), e = wt, (fe === null ? e.memoizedState : fe.next) === null && (e = e.alternate, rt.H = e === null || e.memoizedState === null ? $y : Wy), t;
  }
  function xl(t) {
    if (t !== null && typeof t == "object") {
      if (typeof t.then == "function") return qs(t);
      if (t.$$typeof === q) return;
      if (t.$$typeof === at) return Re(t);
    }
    throw Error(o(438, String(t)));
  }
  function Mf(t) {
    var e = null, a = wt.updateQueue;
    if (a !== null && (e = a.memoCache), e == null) {
      var s = wt.alternate;
      s !== null && (s = s.updateQueue, s !== null && (s = s.memoCache, s != null && (e = {
        data: s.data.map(function(l) {
          return l.slice();
        }),
        index: 0
      })));
    }
    if (e == null && (e = { data: [], index: 0 }), a === null && (a = Sl(), wt.updateQueue = a), a.memoCache = e, a = e.data[e.index], a === void 0)
      for (a = e.data[e.index] = Array(t), s = 0; s < t; s++)
        a[s] = yt;
    return e.index++, a;
  }
  function mi(t, e) {
    return typeof e == "function" ? e(t) : e;
  }
  function Tl(t) {
    var e = oe();
    return Of(e, It, t);
  }
  function Of(t, e, a) {
    var s = t.queue;
    if (s === null) throw Error(o(311));
    s.lastRenderedReducer = a;
    var l = t.baseQueue, c = s.pending;
    if (c !== null) {
      if (l !== null) {
        var p = l.next;
        l.next = c.next, c.next = p;
      }
      e.baseQueue = l = c, s.pending = null;
    }
    if (c = t.baseState, l === null) t.memoizedState = c;
    else {
      e = l.next;
      var S = p = null, R = null, B = e, X = !1;
      do {
        var $ = B.lane & -536870913;
        if ($ !== B.lane ? (Nt & $) === $ : (hi & $) === $) {
          var V = B.revertLane;
          if (V === 0)
            R !== null && (R = R.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: B.action,
              hasEagerState: B.hasEagerState,
              eagerState: B.eagerState,
              next: null
            }), $ === Ta && (X = !0);
          else if ((hi & V) === V) {
            B = B.next, V === Ta && (X = !0);
            continue;
          } else
            $ = {
              lane: 0,
              revertLane: B.revertLane,
              gesture: null,
              action: B.action,
              hasEagerState: B.hasEagerState,
              eagerState: B.eagerState,
              next: null
            }, R === null ? (S = R = $, p = c) : R = R.next = $, wt.lanes |= V, Xi |= V;
          $ = B.action, Da && a(c, $), c = B.hasEagerState ? B.eagerState : a(c, $);
        } else
          V = {
            lane: $,
            revertLane: B.revertLane,
            gesture: B.gesture,
            action: B.action,
            hasEagerState: B.hasEagerState,
            eagerState: B.eagerState,
            next: null
          }, R === null ? (S = R = V, p = c) : R = R.next = V, wt.lanes |= $, Xi |= $;
        B = B.next;
      } while (B !== null && B !== e);
      if (R === null ? p = c : R.next = S, !We(c, t.memoizedState) && (de = !0, X && (a = dr, a !== null)))
        throw a;
      t.memoizedState = c, t.baseState = p, t.baseQueue = R, s.lastRenderedState = c;
    }
    return l === null && (s.lanes = 0), [t.memoizedState, s.dispatch];
  }
  function _f(t) {
    var e = oe(), a = e.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = t;
    var s = a.dispatch, l = a.pending, c = e.memoizedState;
    if (l !== null) {
      a.pending = null;
      var p = l = l.next;
      do
        c = t(c, p.action), p = p.next;
      while (p !== l);
      We(c, e.memoizedState) || (de = !0), e.memoizedState = c, e.baseQueue === null && (e.baseState = c), a.lastRenderedState = c;
    }
    return [c, s];
  }
  function vy(t, e, a) {
    var s = wt, l = oe(), c = Rt;
    if (c) {
      if (a === void 0) throw Error(o(407));
      a = a();
    } else a = e();
    var p = !We(
      (It || l).memoizedState,
      a
    );
    if (p && (l.memoizedState = a, de = !0), l = l.queue, jf(xy.bind(null, s, l, t), [
      t
    ]), t = l.getSnapshot !== e || p || fe !== null && (fe.memoizedState.tag & 1) !== 0, yr(
      t ? 9 : 8,
      { destroy: void 0 },
      Sy.bind(null, s, l, a, e),
      null
    ), t) {
      if (s.flags |= 2048, Zt === null) throw Error(o(349));
      c || (hi & 127) !== 0 || by(s, e, a);
    }
    return a;
  }
  function by(t, e, a) {
    t.flags |= 16384, t = { getSnapshot: e, value: a }, e = wt.updateQueue, e === null ? (e = Sl(), wt.updateQueue = e, e.stores = [t]) : (a = e.stores, a === null ? e.stores = [t] : a.push(t));
  }
  function Sy(t, e, a, s) {
    e.value = a, e.getSnapshot = s, Ty(e) && Ey(t);
  }
  function xy(t, e, a) {
    return a(function() {
      Ty(e) && Ey(t);
    });
  }
  function Ty(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var a = e();
      return !We(t, a);
    } catch {
      return !0;
    }
  }
  function Ey(t) {
    var e = ga(t, 2);
    e !== null && Xe(e, t, 2);
  }
  function Nf(t) {
    var e = Be();
    if (typeof t == "function") {
      var a = t;
      if (t = a(), Da) {
        Mi(!0);
        try {
          a();
        } finally {
          Mi(!1);
        }
      }
    }
    return e.memoizedState = e.baseState = t, e.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: mi,
      lastRenderedState: t
    }, e;
  }
  function Ay(t, e, a, s) {
    return t.baseState = a, Of(
      t,
      It,
      typeof s == "function" ? s : mi
    );
  }
  function hC(t, e, a, s, l) {
    if (Cl(t)) throw Error(o(485));
    if (t = e.action, t !== null) {
      var c = {
        payload: l,
        action: t,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(p) {
          c.listeners.push(p);
        }
      };
      rt.T !== null ? a(!0) : c.isTransition = !1, s(c), a = e.pending, a === null ? (c.next = e.pending = c, Cy(e, c)) : (c.next = a.next, e.pending = a.next = c);
    }
  }
  function Cy(t, e) {
    var a = e.action, s = e.payload, l = t.state;
    if (e.isTransition) {
      var c = rt.T, p = {};
      p.types = c !== null ? c.types : null, rt.T = p;
      try {
        var S = a(l, s), R = rt.S;
        R !== null && R(p, S), wy(t, e, S);
      } catch (B) {
        zf(t, e, B);
      } finally {
        c !== null && p.types !== null && (c.types = p.types), rt.T = c;
      }
    } else
      try {
        c = a(l, s), wy(t, e, c);
      } catch (B) {
        zf(t, e, B);
      }
  }
  function wy(t, e, a) {
    a !== null && typeof a == "object" && typeof a.then == "function" ? a.then(
      function(s) {
        Dy(t, e, s);
      },
      function(s) {
        return zf(t, e, s);
      }
    ) : Dy(t, e, a);
  }
  function Dy(t, e, a) {
    e.status = "fulfilled", e.value = a, Ry(e), t.state = a, e = t.pending, e !== null && (a = e.next, a === e ? t.pending = null : (a = a.next, e.next = a, Cy(t, a)));
  }
  function zf(t, e, a) {
    var s = t.pending;
    if (t.pending = null, s !== null) {
      s = s.next;
      do
        e.status = "rejected", e.reason = a, Ry(e), e = e.next;
      while (e !== s);
    }
    t.action = null;
  }
  function Ry(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function My(t, e) {
    return e;
  }
  function Oy(t, e) {
    if (Rt) {
      var a = Zt.formState;
      if (a !== null) {
        t: {
          var s = wt;
          if (Rt) {
            if (Qt) {
              e: {
                for (var l = Qt, c = gn; l.nodeType !== 8; ) {
                  if (!c) {
                    l = null;
                    break e;
                  }
                  if (l = vn(
                    l.nextSibling
                  ), l === null) {
                    l = null;
                    break e;
                  }
                }
                c = l.data, l = c === "F!" || c === "F" ? l : null;
              }
              if (l) {
                Qt = vn(
                  l.nextSibling
                ), s = l.data === "F!";
                break t;
              }
            }
            ji(s);
          }
          s = !1;
        }
        s && (e = a[0]);
      }
    }
    return a = Be(), a.memoizedState = a.baseState = e, s = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: My,
      lastRenderedState: e
    }, a.queue = s, a = Zy.bind(
      null,
      wt,
      s
    ), s.dispatch = a, s = Nf(!1), c = kf.bind(
      null,
      wt,
      !1,
      s.queue
    ), s = Be(), l = {
      state: e,
      dispatch: null,
      action: t,
      pending: null
    }, s.queue = l, a = hC.bind(
      null,
      wt,
      l,
      c,
      a
    ), l.dispatch = a, s.memoizedState = t, [e, a, !1];
  }
  function _y(t) {
    var e = oe();
    return Ny(e, It, t);
  }
  function Ny(t, e, a) {
    if (e = Of(
      t,
      e,
      My
    )[0], t = Tl(mi)[0], typeof e == "object" && e !== null && typeof e.then == "function")
      try {
        var s = qs(e);
      } catch (p) {
        throw p === hr ? dl : p;
      }
    else s = e;
    e = oe();
    var l = e.queue, c = l.dispatch;
    return a !== e.memoizedState && (wt.flags |= 2048, yr(
      9,
      { destroy: void 0 },
      mC.bind(null, l, a),
      null
    )), [s, c, t];
  }
  function mC(t, e) {
    t.action = e;
  }
  function zy(t) {
    var e = oe(), a = It;
    if (a !== null)
      return Ny(e, a, t);
    oe(), e = e.memoizedState, a = oe();
    var s = a.queue.dispatch;
    return a.memoizedState = t, [e, s, !1];
  }
  function yr(t, e, a, s) {
    return t = { tag: t, create: a, deps: s, inst: e, next: null }, e = wt.updateQueue, e === null && (e = Sl(), wt.updateQueue = e), a = e.lastEffect, a === null ? e.lastEffect = t.next = t : (s = a.next, a.next = t, t.next = s, e.lastEffect = t), t;
  }
  function jy() {
    return oe().memoizedState;
  }
  function El(t, e, a, s) {
    var l = Be();
    wt.flags |= t, l.memoizedState = yr(
      1 | e,
      { destroy: void 0 },
      a,
      s === void 0 ? null : s
    );
  }
  function Al(t, e, a, s) {
    var l = oe();
    s = s === void 0 ? null : s;
    var c = l.memoizedState.inst;
    It !== null && s !== null && Af(s, It.memoizedState.deps) ? l.memoizedState = yr(e, c, a, s) : (wt.flags |= t, l.memoizedState = yr(
      1 | e,
      c,
      a,
      s
    ));
  }
  function Vy(t, e) {
    El(8390656, 8, t, e);
  }
  function jf(t, e) {
    Al(2048, 8, t, e);
  }
  function pC(t) {
    wt.flags |= 4;
    var e = wt.updateQueue;
    if (e === null)
      e = Sl(), wt.updateQueue = e, e.events = [t];
    else {
      var a = e.events;
      a === null ? e.events = [t] : a.push(t);
    }
  }
  function Ly(t) {
    var e = oe().memoizedState;
    return pC({ ref: e, nextImpl: t }), function() {
      if ((kt & 2) !== 0) throw Error(o(440));
      return e.impl.apply(void 0, arguments);
    };
  }
  function By(t, e) {
    return Al(4, 2, t, e);
  }
  function Uy(t, e) {
    return Al(4, 4, t, e);
  }
  function ky(t, e) {
    if (typeof e == "function") {
      t = t();
      var a = e(t);
      return function() {
        typeof a == "function" ? a() : e(null);
      };
    }
    if (e != null)
      return t = t(), e.current = t, function() {
        e.current = null;
      };
  }
  function Hy(t, e, a) {
    a = a != null ? a.concat([t]) : null, Al(4, 4, ky.bind(null, e, t), a);
  }
  function Vf() {
  }
  function Py(t, e) {
    var a = oe();
    e = e === void 0 ? null : e;
    var s = a.memoizedState;
    return e !== null && Af(e, s[1]) ? s[0] : (a.memoizedState = [t, e], t);
  }
  function Gy(t, e) {
    var a = oe();
    e = e === void 0 ? null : e;
    var s = a.memoizedState;
    if (e !== null && Af(e, s[1]))
      return s[0];
    if (s = t(), Da) {
      Mi(!0);
      try {
        t();
      } finally {
        Mi(!1);
      }
    }
    return a.memoizedState = [s, e], s;
  }
  function Lf(t, e, a) {
    return a === void 0 || (hi & 1073741824) !== 0 && (Nt & 261930) === 0 ? t.memoizedState = e : (t.memoizedState = a, t = $v(), wt.lanes |= t, Xi |= t, a);
  }
  function qy(t, e, a, s) {
    return We(a, e) ? a : Hi.current !== null ? (t = Lf(t, a, s), We(t, e) || (de = !0), t) : (hi & 106) === 0 || (hi & 1073741824) !== 0 && (Nt & 261930) === 0 ? (de = !0, t.memoizedState = a) : (t = $v(), wt.lanes |= t, Xi |= t, e);
  }
  function Yy(t, e, a, s, l) {
    var c = gt.p;
    gt.p = c !== 0 && 8 > c ? c : 8;
    var p = rt.T, S = {};
    S.types = p !== null ? p.types : null, rt.T = S, kf(t, !1, e, a);
    try {
      var R = l(), B = rt.S;
      if (B !== null && B(S, R), R !== null && typeof R == "object" && typeof R.then == "function") {
        var X = cC(
          R,
          s
        );
        Ys(
          t,
          e,
          X,
          rn(t)
        );
      } else
        Ys(
          t,
          e,
          s,
          rn(t)
        );
    } catch ($) {
      Ys(
        t,
        e,
        { then: function() {
        }, status: "rejected", reason: $ },
        rn()
      );
    } finally {
      gt.p = c, p !== null && S.types !== null && (p.types = S.types), rt.T = p;
    }
  }
  function gC() {
  }
  function Bf(t, e, a, s) {
    if (t.tag !== 5) throw Error(o(476));
    var l = Iy(t).queue;
    Yy(
      t,
      l,
      e,
      Ut,
      a === null ? gC : function() {
        return Xy(t), a(s);
      }
    );
  }
  function Iy(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: Ut,
      baseState: Ut,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: mi,
        lastRenderedState: Ut
      },
      next: null
    };
    var a = {};
    return e.next = {
      memoizedState: a,
      baseState: a,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: mi,
        lastRenderedState: a
      },
      next: null
    }, t.memoizedState = e, t = t.alternate, t !== null && (t.memoizedState = e), e;
  }
  function Xy(t) {
    var e = Iy(t);
    e.next === null && (e = t.alternate.memoizedState), Ys(
      t,
      e.next.queue,
      {},
      rn()
    );
  }
  function Uf() {
    return Re(Lr);
  }
  function Ky() {
    return oe().memoizedState;
  }
  function Fy() {
    return oe().memoizedState;
  }
  function yC(t) {
    for (var e = t.return; e !== null; ) {
      switch (e.tag) {
        case 24:
        case 3:
          var a = rn();
          t = Ui(a);
          var s = ki(e, t, a);
          s !== null && (Xe(s, e, a), Us(s, e, a)), e = { cache: df() }, t.payload = e;
          return;
      }
      e = e.return;
    }
  }
  function vC(t, e, a) {
    var s = rn();
    a = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Cl(t) ? Qy(e, a) : (a = nf(t, e, a, s), a !== null && (Xe(a, t, s), Jy(a, e, s)));
  }
  function Zy(t, e, a) {
    var s = rn();
    Ys(t, e, a, s);
  }
  function Ys(t, e, a, s) {
    var l = {
      lane: s,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Cl(t)) Qy(e, l);
    else {
      var c = t.alternate;
      if (t.lanes === 0 && (c === null || c.lanes === 0) && (c = e.lastRenderedReducer, c !== null))
        try {
          var p = e.lastRenderedState, S = c(p, a);
          if (l.hasEagerState = !0, l.eagerState = S, We(S, p))
            return nl(t, e, l, 0), Zt === null && el(), !1;
        } catch {
        } finally {
        }
      if (a = nf(t, e, l, s), a !== null)
        return Xe(a, t, s), Jy(a, e, s), !0;
    }
    return !1;
  }
  function kf(t, e, a, s) {
    if (s = {
      lane: 2,
      revertLane: Md(),
      gesture: null,
      action: s,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Cl(t)) {
      if (e) throw Error(o(479));
    } else
      e = nf(
        t,
        a,
        s,
        2
      ), e !== null && Xe(e, t, 2);
  }
  function Cl(t) {
    var e = t.alternate;
    return t === wt || e !== null && e === wt;
  }
  function Qy(t, e) {
    pr = vl = !0;
    var a = t.pending;
    a === null ? e.next = e : (e.next = a.next, a.next = e), t.pending = e;
  }
  function Jy(t, e, a) {
    if ((a & 4194048) !== 0) {
      var s = e.lanes;
      s &= t.pendingLanes, a |= s, e.lanes = a, $p(t, a);
    }
  }
  var wl = {
    readContext: Re,
    use: xl,
    useCallback: ae,
    useContext: ae,
    useEffect: ae,
    useImperativeHandle: ae,
    useLayoutEffect: ae,
    useInsertionEffect: ae,
    useMemo: ae,
    useReducer: ae,
    useRef: ae,
    useState: ae,
    useDebugValue: ae,
    useDeferredValue: ae,
    useTransition: ae,
    useSyncExternalStore: ae,
    useId: ae,
    useHostTransitionStatus: ae,
    useFormState: ae,
    useActionState: ae,
    useOptimistic: ae,
    useMemoCache: ae,
    useCacheRefresh: ae,
    useEffectEvent: ae
  }, $y = {
    readContext: Re,
    use: xl,
    useCallback: function(t, e) {
      return Be().memoizedState = [
        t,
        e === void 0 ? null : e
      ], t;
    },
    useContext: Re,
    useEffect: Vy,
    useImperativeHandle: function(t, e, a) {
      a = a != null ? a.concat([t]) : null, El(
        4194308,
        4,
        ky.bind(null, e, t),
        a
      );
    },
    useLayoutEffect: function(t, e) {
      return El(4194308, 4, t, e);
    },
    useInsertionEffect: function(t, e) {
      El(4, 2, t, e);
    },
    useMemo: function(t, e) {
      var a = Be();
      e = e === void 0 ? null : e;
      var s = t();
      if (Da) {
        Mi(!0);
        try {
          t();
        } finally {
          Mi(!1);
        }
      }
      return a.memoizedState = [s, e], s;
    },
    useReducer: function(t, e, a) {
      var s = Be();
      if (a !== void 0) {
        var l = a(e);
        if (Da) {
          Mi(!0);
          try {
            a(e);
          } finally {
            Mi(!1);
          }
        }
      } else l = e;
      return s.memoizedState = s.baseState = l, t = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: t,
        lastRenderedState: l
      }, s.queue = t, t = t.dispatch = vC.bind(
        null,
        wt,
        t
      ), [s.memoizedState, t];
    },
    useRef: function(t) {
      var e = Be();
      return t = { current: t }, e.memoizedState = t;
    },
    useState: function(t) {
      t = Nf(t);
      var e = t.queue, a = Zy.bind(null, wt, e);
      return e.dispatch = a, [t.memoizedState, a];
    },
    useDebugValue: Vf,
    useDeferredValue: function(t, e) {
      var a = Be();
      return Lf(a, t, e);
    },
    useTransition: function() {
      var t = Nf(!1);
      return t = Yy.bind(
        null,
        wt,
        t.queue,
        !0,
        !1
      ), Be().memoizedState = t, [!1, t];
    },
    useSyncExternalStore: function(t, e, a) {
      var s = wt, l = Be();
      if (Rt) {
        if (a === void 0)
          throw Error(o(407));
        a = a();
      } else {
        if (a = e(), Zt === null)
          throw Error(o(349));
        (Nt & 127) !== 0 || by(s, e, a);
      }
      l.memoizedState = a;
      var c = { value: a, getSnapshot: e };
      return l.queue = c, Vy(xy.bind(null, s, c, t), [
        t
      ]), s.flags |= 2048, yr(
        9,
        { destroy: void 0 },
        Sy.bind(
          null,
          s,
          c,
          a,
          e
        ),
        null
      ), a;
    },
    useId: function() {
      var t = Be(), e = Zt.identifierPrefix;
      if (Rt) {
        var a = Gn, s = Pn;
        a = (s & ~(1 << 32 - Je(s) - 1)).toString(32) + a, e = "_" + e + "R_" + a, a = bl++, 0 < a && (e += "H" + a.toString(32)), e += "_";
      } else
        a = fC++, e = "_" + e + "r_" + a.toString(32) + "_";
      return t.memoizedState = e;
    },
    useHostTransitionStatus: Uf,
    useFormState: Oy,
    useActionState: Oy,
    useOptimistic: function(t) {
      var e = Be();
      e.memoizedState = e.baseState = t;
      var a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return e.queue = a, e = kf.bind(
        null,
        wt,
        !0,
        a
      ), a.dispatch = e, [t, e];
    },
    useMemoCache: Mf,
    useCacheRefresh: function() {
      return Be().memoizedState = yC.bind(
        null,
        wt
      );
    },
    useEffectEvent: function(t) {
      var e = Be(), a = { impl: t };
      return e.memoizedState = a, function() {
        if ((kt & 2) !== 0)
          throw Error(o(440));
        return a.impl.apply(void 0, arguments);
      };
    }
  }, Wy = {
    readContext: Re,
    use: xl,
    useCallback: Py,
    useContext: Re,
    useEffect: jf,
    useImperativeHandle: Hy,
    useInsertionEffect: By,
    useLayoutEffect: Uy,
    useMemo: Gy,
    useReducer: Tl,
    useRef: jy,
    useState: function() {
      return Tl(mi);
    },
    useDebugValue: Vf,
    useDeferredValue: function(t, e) {
      var a = oe();
      return qy(
        a,
        It.memoizedState,
        t,
        e
      );
    },
    useTransition: function() {
      var t = Tl(mi)[0], e = oe().memoizedState;
      return [
        typeof t == "boolean" ? t : qs(t),
        e
      ];
    },
    useSyncExternalStore: vy,
    useId: Ky,
    useHostTransitionStatus: Uf,
    useFormState: _y,
    useActionState: _y,
    useOptimistic: function(t, e) {
      var a = oe();
      return Ay(a, It, t, e);
    },
    useMemoCache: Mf,
    useCacheRefresh: Fy,
    useEffectEvent: Ly
  }, bC = {
    readContext: Re,
    use: xl,
    useCallback: Py,
    useContext: Re,
    useEffect: jf,
    useImperativeHandle: Hy,
    useInsertionEffect: By,
    useLayoutEffect: Uy,
    useMemo: Gy,
    useReducer: _f,
    useRef: jy,
    useState: function() {
      return _f(mi);
    },
    useDebugValue: Vf,
    useDeferredValue: function(t, e) {
      var a = oe();
      return It === null ? Lf(a, t, e) : qy(
        a,
        It.memoizedState,
        t,
        e
      );
    },
    useTransition: function() {
      var t = _f(mi)[0], e = oe().memoizedState;
      return [
        typeof t == "boolean" ? t : qs(t),
        e
      ];
    },
    useSyncExternalStore: vy,
    useId: Ky,
    useHostTransitionStatus: Uf,
    useFormState: zy,
    useActionState: zy,
    useOptimistic: function(t, e) {
      var a = oe();
      return It !== null ? Ay(a, It, t, e) : (a.baseState = t, [t, a.queue.dispatch]);
    },
    useMemoCache: Mf,
    useCacheRefresh: Fy,
    useEffectEvent: Ly
  };
  function Hf(t, e, a, s) {
    e = t.memoizedState, a = a(s, e), a = a == null ? e : N({}, e, a), t.memoizedState = a, t.lanes === 0 && (t.updateQueue.baseState = a);
  }
  var Pf = {
    enqueueSetState: function(t, e, a) {
      t = t._reactInternals;
      var s = rn(), l = Ui(s);
      l.payload = e, a != null && (l.callback = a), e = ki(t, l, s), e !== null && (Xe(e, t, s), Us(e, t, s));
    },
    enqueueReplaceState: function(t, e, a) {
      t = t._reactInternals;
      var s = rn(), l = Ui(s);
      l.tag = 1, l.payload = e, a != null && (l.callback = a), e = ki(t, l, s), e !== null && (Xe(e, t, s), Us(e, t, s));
    },
    enqueueForceUpdate: function(t, e) {
      t = t._reactInternals;
      var a = rn(), s = Ui(a);
      s.tag = 2, e != null && (s.callback = e), e = ki(t, s, a), e !== null && (Xe(e, t, a), Us(e, t, a));
    }
  };
  function tv(t, e, a, s, l, c, p) {
    return t = t.stateNode, typeof t.shouldComponentUpdate == "function" ? t.shouldComponentUpdate(s, c, p) : e.prototype && e.prototype.isPureReactComponent ? !Os(a, s) || !Os(l, c) : !0;
  }
  function ev(t, e, a, s) {
    t = e.state, typeof e.componentWillReceiveProps == "function" && e.componentWillReceiveProps(a, s), typeof e.UNSAFE_componentWillReceiveProps == "function" && e.UNSAFE_componentWillReceiveProps(a, s), e.state !== t && Pf.enqueueReplaceState(e, e.state, null);
  }
  function Ra(t, e) {
    var a = e;
    if ("ref" in e) {
      a = {};
      for (var s in e)
        s !== "ref" && (a[s] = e[s]);
    }
    if (t = t.defaultProps) {
      a === e && (a = N({}, a));
      for (var l in t)
        a[l] === void 0 && (a[l] = t[l]);
    }
    return a;
  }
  function nv(t) {
    tl(t);
  }
  function iv(t) {
    console.error(t);
  }
  function av(t) {
    tl(t);
  }
  function Dl(t, e) {
    try {
      var a = t.onUncaughtError;
      a(e.value, { componentStack: e.stack });
    } catch (s) {
      setTimeout(function() {
        throw s;
      });
    }
  }
  function rv(t, e, a) {
    try {
      var s = t.onCaughtError;
      s(a.value, {
        componentStack: a.stack,
        errorBoundary: e.tag === 1 ? e.stateNode : null
      });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function Gf(t, e, a) {
    return a = Ui(a), a.tag = 3, a.payload = { element: null }, a.callback = function() {
      Dl(t, e);
    }, a;
  }
  function sv(t) {
    return t = Ui(t), t.tag = 3, t;
  }
  function ov(t, e, a, s) {
    var l = a.type.getDerivedStateFromError;
    if (typeof l == "function") {
      var c = s.value;
      t.payload = function() {
        return l(c);
      }, t.callback = function() {
        rv(e, a, s);
      };
    }
    var p = a.stateNode;
    p !== null && typeof p.componentDidCatch == "function" && (t.callback = function() {
      rv(e, a, s), typeof l != "function" && (Ki === null ? Ki = /* @__PURE__ */ new Set([this]) : Ki.add(this));
      var S = s.stack;
      this.componentDidCatch(s.value, {
        componentStack: S !== null ? S : ""
      });
    });
  }
  function SC(t, e, a, s, l) {
    if (a.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
      if (e = a.alternate, e !== null && Sa(
        e,
        a,
        l,
        !0
      ), a = Me.current, a !== null) {
        switch (a.tag) {
          case 31:
          case 13:
          case 19:
            return je === null ? Fl() : a.alternate === null && re === 0 && (re = 3), a.flags &= -257, a.flags |= 65536, a.lanes = l, s === hl ? a.flags |= 16384 : (e = a.updateQueue, e === null ? a.updateQueue = /* @__PURE__ */ new Set([s]) : e.add(s), wd(t, s, l)), !1;
          case 22:
            return a.flags |= 65536, s === hl ? a.flags |= 16384 : (e = a.updateQueue, e === null ? (e = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([s])
            }, a.updateQueue = e) : (a = e.retryQueue, a === null ? e.retryQueue = /* @__PURE__ */ new Set([s]) : a.add(s)), wd(t, s, l)), !1;
        }
        throw Error(o(435, a.tag));
      }
      return wd(t, s, l), Fl(), !1;
    }
    if (Rt)
      return e = Me.current, e !== null ? ((e.flags & 65536) === 0 && (e.flags |= 256), e.flags |= 65536, e.lanes = l, s !== lf && (t = Error(o(422), { cause: s }), zs(hn(t, a)))) : (s !== lf && (e = Error(o(423), {
        cause: s
      }), zs(
        hn(e, a)
      )), t = t.current.alternate, t.flags |= 65536, l &= -l, t.lanes |= l, s = hn(s, a), l = Gf(
        t.stateNode,
        s,
        l
      ), vf(t, l), re !== 4 && (re = 2)), !1;
    var c = Error(o(520), { cause: s });
    if (c = hn(c, a), $s === null ? $s = [c] : $s.push(c), re !== 4 && (re = 2), e === null) return !0;
    s = hn(s, a), a = e;
    do {
      switch (a.tag) {
        case 3:
          return a.flags |= 65536, t = l & -l, a.lanes |= t, t = Gf(a.stateNode, s, t), vf(a, t), !1;
        case 1:
          if (e = a.type, c = a.stateNode, (a.flags & 128) === 0 && (typeof e.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (Ki === null || !Ki.has(c))))
            return a.flags |= 65536, l &= -l, a.lanes |= l, l = sv(l), ov(
              l,
              t,
              a,
              s
            ), vf(a, l), !1;
          break;
        case 22:
          if (a.memoizedState !== null)
            return a.flags |= 65536, !1;
      }
      a = a.return;
    } while (a !== null);
    return !1;
  }
  var qf = Error(o(461)), de = !1;
  function ge(t, e, a, s) {
    e.child = t === null ? fy(e, null, a, s) : wa(
      e,
      t.child,
      a,
      s
    );
  }
  function lv(t, e, a, s, l) {
    a = a.render;
    var c = e.ref;
    if ("ref" in s) {
      var p = {};
      for (var S in s)
        S !== "ref" && (p[S] = s[S]);
    } else p = s;
    return xa(e), s = Cf(
      t,
      e,
      a,
      p,
      c,
      l
    ), S = wf(), t !== null && !de ? (Df(t, e, l), pi(t, e, l)) : (Rt && S && sl(e), e.flags |= 1, ge(t, e, s, l), e.child);
  }
  function uv(t, e, a, s, l) {
    if (t === null) {
      var c = a.type;
      return typeof c == "function" && !af(c) && c.defaultProps === void 0 && a.compare === null ? (e.tag = 15, e.type = c, cv(
        t,
        e,
        c,
        s,
        l
      )) : (t = al(
        a.type,
        null,
        s,
        e,
        e.mode,
        l
      ), t.ref = e.ref, t.return = e, e.child = t);
    }
    if (c = t.child, !Jf(t, l)) {
      var p = c.memoizedProps;
      if (a = a.compare, a = a !== null ? a : Os, a(p, s) && t.ref === e.ref)
        return pi(t, e, l);
    }
    return e.flags |= 1, t = ui(c, s), t.ref = e.ref, t.return = e, e.child = t;
  }
  function cv(t, e, a, s, l) {
    if (t !== null) {
      var c = t.memoizedProps;
      if (Os(c, s) && t.ref === e.ref)
        if (de = !1, e.pendingProps = s = c, Jf(t, l))
          (t.flags & 131072) !== 0 && (de = !0);
        else
          return e.lanes = t.lanes, pi(t, e, l);
    }
    return Yf(
      t,
      e,
      a,
      s,
      l
    );
  }
  function fv(t, e, a, s) {
    var l = s.children, c = t !== null ? t.memoizedState : null;
    if (t === null && e.stateNode === null && (e.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), s.mode === "hidden") {
      if ((e.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | a : a, t !== null) {
          for (s = e.child = t.child, l = 0; s !== null; )
            l = l | s.lanes | s.childLanes, s = s.sibling;
          s = l & ~c;
        } else s = 0, e.child = null;
        return dv(
          t,
          e,
          c,
          a,
          s
        );
      }
      if ((a & 536870912) !== 0)
        e.memoizedState = { baseLanes: 0, cachePool: null }, t !== null && fl(
          e,
          c !== null ? c.cachePool : null
        ), c !== null ? my(e, c) : Sf(), py(e);
      else
        return s = e.lanes = 536870912, dv(
          t,
          e,
          c !== null ? c.baseLanes | a : a,
          a,
          s
        );
    } else
      c !== null ? (fl(e, c.cachePool), my(e, c), Gi(), e.memoizedState = null) : (t !== null && fl(e, null), Sf(), Gi());
    return ge(t, e, l, a), e.child;
  }
  function Is(t, e) {
    return t !== null && t.tag === 22 || e.stateNode !== null || (e.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), e.sibling;
  }
  function dv(t, e, a, s, l) {
    var c = mf();
    return c = c === null ? null : { parent: ce._currentValue, pool: c }, e.memoizedState = {
      baseLanes: a,
      cachePool: c
    }, t !== null && fl(e, null), Sf(), py(e), t !== null && Sa(t, e, s, !0), e.childLanes = l, null;
  }
  function Rl(t, e) {
    return e = Ml(
      { mode: e.mode, children: e.children },
      t.mode
    ), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function hv(t, e, a) {
    return wa(e, t.child, null, a), t = Rl(e, e.pendingProps), t.flags |= 2, tn(e), e.memoizedState = null, t;
  }
  function xC(t, e, a) {
    var s = e.pendingProps, l = (e.flags & 128) !== 0;
    if (e.flags &= -129, t === null) {
      if (Rt) {
        if (s.mode === "hidden")
          return t = Rl(e, s), e.lanes = 536870912, t.memoizedState = { baseLanes: 0, cachePool: null }, Is(null, t);
        if (Tf(e), (t = Qt) ? (t = k0(
          t,
          gn
        ), t = t !== null && t.data === "&" ? t : null, t !== null && (e.memoizedState = {
          dehydrated: t,
          treeContext: Ni !== null ? { id: Pn, overflow: Gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, a = Qg(t), a.return = e, e.child = a, Ee = e, Qt = null)) : t = null, t === null) throw ji(e);
        return e.lanes = 536870912, null;
      }
      return Rl(e, s);
    }
    var c = t.memoizedState;
    if (c !== null) {
      var p = c.dehydrated;
      if (Tf(e), l)
        if (e.flags & 256)
          e.flags &= -257, e = hv(
            t,
            e,
            a
          );
        else if (e.memoizedState !== null)
          e.child = t.child, e.flags |= 128, e = null;
        else throw Error(o(558));
      else if (de || Sa(t, e, a, !1), l = (a & t.childLanes) !== 0, de || l) {
        if (Hi.current === null) {
          if (s = Zt, s !== null && (p = Wp(s, a), p !== 0 && p !== c.retryLane))
            throw c.retryLane = p, ga(t, p), Xe(s, t, p), qf;
          Fl();
        }
        e = hv(
          t,
          e,
          a
        );
      } else
        t = c.treeContext, Qt = vn(p.nextSibling), Ee = e, Rt = !0, zi = null, gn = !1, t !== null && Wg(e, t), e = Rl(e, s), e.flags |= 134221824;
      return e;
    }
    return t = ui(t.child, {
      mode: s.mode,
      children: s.children
    }), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function vr(t, e) {
    var a = e.ref;
    if (a === null)
      t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof a != "function" && typeof a != "object")
        throw Error(o(284));
      (t === null || t.ref !== a) && (e.flags |= 4194816);
    }
  }
  function Yf(t, e, a, s, l) {
    return xa(e), a = Cf(
      t,
      e,
      a,
      s,
      void 0,
      l
    ), s = wf(), t !== null && !de ? (Df(t, e, l), pi(t, e, l)) : (Rt && s && sl(e), e.flags |= 1, ge(t, e, a, l), e.child);
  }
  function mv(t, e, a, s, l, c) {
    return xa(e), e.updateQueue = null, a = yy(
      e,
      s,
      a,
      l
    ), gy(t), s = wf(), t !== null && !de ? (Df(t, e, c), pi(t, e, c)) : (Rt && s && sl(e), e.flags |= 1, ge(t, e, a, c), e.child);
  }
  function pv(t, e, a, s, l) {
    if (xa(e), e.stateNode === null) {
      var c = lr, p = a.contextType;
      typeof p == "object" && p !== null && (c = Re(p)), c = new a(s, c), e.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = Pf, e.stateNode = c, c._reactInternals = e, c = e.stateNode, c.props = s, c.state = e.memoizedState, c.refs = {}, gf(e), p = a.contextType, c.context = typeof p == "object" && p !== null ? Re(p) : lr, c.state = e.memoizedState, p = a.getDerivedStateFromProps, typeof p == "function" && (Hf(
        e,
        a,
        p,
        s
      ), c.state = e.memoizedState), typeof a.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (p = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), p !== c.state && Pf.enqueueReplaceState(c, c.state, null), Hs(e, s, c, l), ks(), c.state = e.memoizedState), typeof c.componentDidMount == "function" && (e.flags |= 4194308), s = !0;
    } else if (t === null) {
      c = e.stateNode;
      var S = e.memoizedProps, R = Ra(a, S);
      c.props = R;
      var B = c.context, X = a.contextType;
      p = lr, typeof X == "object" && X !== null && (p = Re(X));
      var $ = a.getDerivedStateFromProps;
      X = typeof $ == "function" || typeof c.getSnapshotBeforeUpdate == "function", S = e.pendingProps !== S, X || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (S || B !== p) && ev(
        e,
        c,
        s,
        p
      ), Bi = !1;
      var V = e.memoizedState;
      c.state = V, Hs(e, s, c, l), ks(), B = e.memoizedState, S || V !== B || Bi ? (typeof $ == "function" && (Hf(
        e,
        a,
        $,
        s
      ), B = e.memoizedState), (R = Bi || tv(
        e,
        a,
        R,
        s,
        V,
        B,
        p
      )) ? (X || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (e.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (e.flags |= 4194308), e.memoizedProps = s, e.memoizedState = B), c.props = s, c.state = B, c.context = p, s = R) : (typeof c.componentDidMount == "function" && (e.flags |= 4194308), s = !1);
    } else {
      c = e.stateNode, yf(t, e), p = e.memoizedProps, X = Ra(a, p), c.props = X, $ = e.pendingProps, V = c.context, B = a.contextType, R = lr, typeof B == "object" && B !== null && (R = Re(B)), S = a.getDerivedStateFromProps, (B = typeof S == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (p !== $ || V !== R) && ev(
        e,
        c,
        s,
        R
      ), Bi = !1, V = e.memoizedState, c.state = V, Hs(e, s, c, l), ks();
      var Y = e.memoizedState;
      p !== $ || V !== Y || Bi || t !== null && t.dependencies !== null && ul(t.dependencies) ? (typeof S == "function" && (Hf(
        e,
        a,
        S,
        s
      ), Y = e.memoizedState), (X = Bi || tv(
        e,
        a,
        X,
        s,
        V,
        Y,
        R
      ) || t !== null && t.dependencies !== null && ul(t.dependencies)) ? (B || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(s, Y, R), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        s,
        Y,
        R
      )), typeof c.componentDidUpdate == "function" && (e.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (e.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || p === t.memoizedProps && V === t.memoizedState || (e.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === t.memoizedProps && V === t.memoizedState || (e.flags |= 1024), e.memoizedProps = s, e.memoizedState = Y), c.props = s, c.state = Y, c.context = R, s = X) : (typeof c.componentDidUpdate != "function" || p === t.memoizedProps && V === t.memoizedState || (e.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || p === t.memoizedProps && V === t.memoizedState || (e.flags |= 1024), s = !1);
    }
    return c = s, vr(t, e), s = (e.flags & 128) !== 0, c || s ? (c = e.stateNode, a = s && typeof a.getDerivedStateFromError != "function" ? null : c.render(), e.flags |= 1, t !== null && s ? (e.child = wa(
      e,
      t.child,
      null,
      l
    ), e.child = wa(
      e,
      null,
      a,
      l
    )) : ge(t, e, a, l), e.memoizedState = c.state, t = e.child) : t = pi(
      t,
      e,
      l
    ), t;
  }
  function gv(t, e, a, s) {
    return va(), e.flags |= 256, ge(t, e, a, s), e.child;
  }
  var If = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Xf(t) {
    return { baseLanes: t, cachePool: ry() };
  }
  function Kf(t, e, a) {
    return t = t !== null ? t.childLanes & ~a : 0, e && (t |= an), t;
  }
  function yv(t, e, a) {
    var s = e.pendingProps, l = !1, c = (e.flags & 128) !== 0, p;
    if ((p = c) || (p = t !== null && t.memoizedState === null ? !1 : (Oe.current & 2) !== 0), p && (l = !0, e.flags &= -129), p = (e.flags & 32) !== 0, e.flags &= -33, t === null) {
      if (Rt) {
        if (l ? Pi(e) : Gi(), (t = Qt) ? (t = k0(
          t,
          gn
        ), t = t !== null && t.data !== "&" ? t : null, t !== null && (e.memoizedState = {
          dehydrated: t,
          treeContext: Ni !== null ? { id: Pn, overflow: Gn } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, a = Qg(t), a.return = e, e.child = a, Ee = e, Qt = null)) : t = null, t === null) throw ji(e);
        return Xd(t) ? e.lanes = 32 : e.lanes = 536870912, null;
      }
      return c = s.children, s = s.fallback, l ? (Gi(), l = e.mode, c = Ml(
        { mode: "hidden", children: c },
        l
      ), s = ya(
        s,
        l,
        a,
        null
      ), c.return = e, s.return = e, c.sibling = s, e.child = c, s = e.child, s.memoizedState = Xf(a), s.childLanes = Kf(
        t,
        p,
        a
      ), e.memoizedState = If, Is(null, s)) : (Pi(e), Ff(e, c));
    }
    var S = t.memoizedState;
    if (S !== null) {
      var R = S.dehydrated;
      if (R !== null)
        return TC(
          t,
          e,
          c,
          p,
          s,
          R,
          S,
          a
        );
    }
    return l ? (Gi(), l = s.fallback, c = e.mode, S = t.child, R = S.sibling, s = ui(S, {
      mode: "hidden",
      children: s.children
    }), s.subtreeFlags = S.subtreeFlags & 1206910976, R !== null ? l = ui(R, l) : (l = ya(
      l,
      c,
      a,
      null
    ), l.flags |= 2), l.return = e, s.return = e, s.sibling = l, e.child = s, Is(null, s), s = e.child, l = t.child.memoizedState, l === null ? l = Xf(a) : (c = l.cachePool, c !== null ? (S = ce._currentValue, c = c.parent !== S ? { parent: S, pool: S } : c) : c = ry(), l = {
      baseLanes: l.baseLanes | a,
      cachePool: c
    }), s.memoizedState = l, s.childLanes = Kf(
      t,
      p,
      a
    ), e.memoizedState = If, Is(t.child, s)) : (Pi(e), a = t.child, t = a.sibling, a = ui(a, {
      mode: "visible",
      children: s.children
    }), a.return = e, a.sibling = null, t !== null && (p = e.deletions, p === null ? (e.deletions = [t], e.flags |= 16) : p.push(t)), e.child = a, e.memoizedState = null, a);
  }
  function Ff(t, e) {
    return e = Ml(
      { mode: "visible", children: e },
      t.mode
    ), e.return = t, t.child = e;
  }
  function Ml(t, e) {
    return t = Ge(22, t, null, e), t.lanes = 0, t;
  }
  function Ol(t, e, a) {
    return wa(e, t.child, null, a), t = Ff(
      e,
      e.pendingProps.children
    ), t.flags |= 2, e.memoizedState = null, t;
  }
  function TC(t, e, a, s, l, c, p, S) {
    if (a)
      return e.flags & 256 ? (Pi(e), e.flags &= -257, Ol(
        t,
        e,
        S
      )) : e.memoizedState !== null ? (Gi(), e.child = t.child, e.flags |= 128, null) : (Gi(), c = l.fallback, p = e.mode, l = Ml(
        { mode: "visible", children: l.children },
        p
      ), c = ya(
        c,
        p,
        S,
        null
      ), c.flags |= 2, l.return = e, c.return = e, l.sibling = c, e.child = l, wa(e, t.child, null, S), l = e.child, l.memoizedState = Xf(S), l.childLanes = Kf(
        t,
        s,
        S
      ), e.memoizedState = If, Is(null, l));
    if (Pi(e), Xd(c)) {
      if (s = c.nextSibling && c.nextSibling.dataset, s) var R = s.dgst;
      return s = R, s !== "" && (l = Error(o(419)), l.stack = "", l.digest = s, zs({ value: l, source: null, stack: null })), Ol(
        t,
        e,
        S
      );
    }
    if (de || Sa(t, e, S, !1), s = (S & t.childLanes) !== 0, de || s) {
      if (Hi.current !== null)
        return Ol(
          t,
          e,
          S
        );
      if (s = Zt, s !== null && (l = Wp(
        s,
        S
      ), l !== 0 && l !== p.retryLane))
        throw p.retryLane = l, ga(t, l), Xe(s, t, l), qf;
      return Id(c) || Fl(), Ol(
        t,
        e,
        S
      );
    }
    return Id(c) ? (e.flags |= 192, e.child = t.child, null) : (t = p.treeContext, Qt = vn(c.nextSibling), Ee = e, Rt = !0, zi = null, gn = !1, t !== null && Wg(e, t), e = Ff(
      e,
      l.children
    ), e.flags |= 134221824, e);
  }
  function vv(t, e, a) {
    t.lanes |= e;
    var s = t.alternate;
    s !== null && (s.lanes |= e), ll(t.return, e, a);
  }
  function bv(t) {
    for (var e = null; t !== null; ) {
      var a = t.alternate;
      a !== null && yl(a) === null && (e = t), t = t.sibling;
    }
    return e;
  }
  function _l(t, e, a, s, l, c) {
    var p = t.memoizedState;
    p === null ? t.memoizedState = {
      isBackwards: e,
      rendering: null,
      renderingStartTime: 0,
      last: s,
      tail: a,
      tailMode: l,
      treeForkCount: c
    } : (p.isBackwards = e, p.rendering = null, p.renderingStartTime = 0, p.last = s, p.tail = a, p.tailMode = l, p.treeForkCount = c);
  }
  function Zf(t) {
    var e = t.child;
    for (t.child = null; e !== null; ) {
      var a = e.sibling;
      e.sibling = t.child, t.child = e, e = a;
    }
  }
  function Qf(t, e, a) {
    var s = e.pendingProps, l = s.revealOrder, c = s.tail;
    s = s.children;
    var p = Oe.current;
    if (e.flags & 128)
      return Ps(e, p), null;
    var S = (p & 2) !== 0;
    if (S ? (p = p & 1 | 2, e.flags |= 128) : p &= 1, Ps(e, p), l === "backwards" && t !== null ? (Zf(t), ge(t, e, s, a), Zf(t)) : ge(t, e, s, a), s = Rt ? Ns : 0, !S && t !== null && (t.flags & 128) !== 0)
      t: for (t = e.child; t !== null; ) {
        if (t.tag === 13)
          t.memoizedState !== null && vv(t, a, e);
        else if (t.tag === 19)
          vv(t, a, e);
        else if (t.child !== null) {
          t.child.return = t, t = t.child;
          continue;
        }
        if (t === e) break t;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e)
            break t;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    switch (l) {
      case "backwards":
        a = bv(e.child), a === null ? (l = e.child, e.child = null) : (l = a.sibling, a.sibling = null, Zf(e)), _l(
          e,
          !0,
          l,
          null,
          c,
          s
        );
        break;
      case "unstable_legacy-backwards":
        for (a = null, l = e.child, e.child = null; l !== null; ) {
          if (t = l.alternate, t !== null && yl(t) === null) {
            e.child = l;
            break;
          }
          t = l.sibling, l.sibling = a, a = l, l = t;
        }
        _l(
          e,
          !0,
          a,
          null,
          c,
          s
        );
        break;
      case "together":
        _l(
          e,
          !1,
          null,
          null,
          void 0,
          s
        );
        break;
      case "independent":
        e.memoizedState = null;
        break;
      default:
        a = bv(e.child), a === null ? (l = e.child, e.child = null) : (l = a.sibling, a.sibling = null), _l(
          e,
          !1,
          l,
          a,
          c,
          s
        );
    }
    return e.child;
  }
  function Sv(t, e, a) {
    var s = e.pendingProps;
    return Vi(e, e.type, s.value), ge(t, e, s.children, a), e.child;
  }
  function pi(t, e, a) {
    if (t !== null && (e.dependencies = t.dependencies), Xi |= e.lanes, (a & e.childLanes) === 0)
      if (t !== null) {
        if (Sa(
          t,
          e,
          a,
          !1
        ), (a & e.childLanes) === 0)
          return null;
      } else return null;
    if (t !== null && e.child !== t.child)
      throw Error(o(153));
    if (e.child !== null) {
      for (t = e.child, a = ui(t, t.pendingProps), e.child = a, a.return = e; t.sibling !== null; )
        t = t.sibling, a = a.sibling = ui(t, t.pendingProps), a.return = e;
      a.sibling = null;
    }
    return e.child;
  }
  function Jf(t, e) {
    return (t.lanes & e) !== 0 ? !0 : (t = t.dependencies, !!(t !== null && ul(t)));
  }
  function EC(t, e, a) {
    switch (e.tag) {
      case 3:
        kn(e, e.stateNode.containerInfo), Vi(e, ce, t.memoizedState.cache), va();
        break;
      case 27:
      case 5:
        Ec(e);
        break;
      case 4:
        kn(e, e.stateNode.containerInfo);
        break;
      case 10:
        Vi(
          e,
          e.type,
          e.memoizedProps.value
        );
        break;
      case 31:
        if (e.memoizedState !== null)
          return e.flags |= 128, Tf(e), null;
        break;
      case 13:
        var s = e.memoizedState;
        if (s !== null) {
          if (s.dehydrated !== null)
            return Pi(e), e.flags |= 128, null;
          s = Sa(
            t,
            e,
            a,
            !1
          );
          var l = e.child.childLanes;
          return s || (a & l) !== 0 ? yv(t, e, a) : (Pi(e), t = pi(
            t,
            e,
            a
          ), t !== null ? t.sibling : null);
        }
        Pi(e);
        break;
      case 19:
        if (e.flags & 128)
          return Qf(
            t,
            e,
            a
          );
        if (l = (t.flags & 128) !== 0, s = (a & e.childLanes) !== 0, s || (Sa(
          t,
          e,
          a,
          !1
        ), s = (a & e.childLanes) !== 0), l) {
          if (s)
            return Qf(
              t,
              e,
              a
            );
          e.flags |= 128;
        }
        if (l = e.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), Ps(e, Oe.current), s) break;
        return null;
      case 22:
        return e.lanes = 0, fv(
          t,
          e,
          a,
          e.pendingProps
        );
      case 24:
        Vi(e, ce, t.memoizedState.cache);
    }
    return pi(t, e, a);
  }
  function xv(t, e, a) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps)
        de = !0;
      else {
        if (!Jf(t, a) && (e.flags & 128) === 0)
          return de = !1, EC(
            t,
            e,
            a
          );
        de = (t.flags & 131072) !== 0;
      }
    else
      de = !1, Rt && (e.flags & 1048576) !== 0 && $g(e, Ns, e.index);
    switch (e.lanes = 0, e.tag) {
      case 16:
        t: {
          var s = e.pendingProps;
          if (t = Aa(e.elementType), e.type = t, typeof t == "function")
            af(t) ? (s = Ra(t, s), e.tag = 1, e = pv(
              null,
              e,
              t,
              s,
              a
            )) : (e.tag = 0, e = Yf(
              null,
              e,
              t,
              s,
              a
            ));
          else {
            if (t != null) {
              var l = t.$$typeof;
              if (l === U) {
                e.tag = 11, e = lv(
                  null,
                  e,
                  t,
                  s,
                  a
                );
                break t;
              } else if (l === Z) {
                e.tag = 14, e = uv(
                  null,
                  e,
                  t,
                  s,
                  a
                );
                break t;
              } else if (l === at) {
                e.tag = 10, e.type = t, e = Sv(
                  null,
                  e,
                  a
                );
                break t;
              }
            }
            throw e = lt(t) || t, Error(o(306, e, ""));
          }
        }
        return e;
      case 0:
        return Yf(
          t,
          e,
          e.type,
          e.pendingProps,
          a
        );
      case 1:
        return s = e.type, l = Ra(
          s,
          e.pendingProps
        ), pv(
          t,
          e,
          s,
          l,
          a
        );
      case 3:
        t: {
          if (kn(
            e,
            e.stateNode.containerInfo
          ), t === null) throw Error(o(387));
          s = e.pendingProps;
          var c = e.memoizedState;
          l = c.element, yf(t, e), Hs(e, s, null, a);
          var p = e.memoizedState;
          if (s = p.cache, Vi(e, ce, s), s !== c.cache && ff(
            e,
            [ce],
            a,
            !0
          ), ks(), s = p.element, c.isDehydrated)
            if (c = {
              element: s,
              isDehydrated: !1,
              cache: p.cache
            }, e.updateQueue.baseState = c, e.memoizedState = c, e.flags & 256) {
              e = gv(
                t,
                e,
                s,
                a
              );
              break t;
            } else if (s !== l) {
              l = hn(
                Error(o(424)),
                e
              ), zs(l), e = gv(
                t,
                e,
                s,
                a
              );
              break t;
            } else {
              switch (t = e.stateNode.containerInfo, t.nodeType) {
                case 9:
                  t = t.body;
                  break;
                default:
                  t = t.nodeName === "HTML" ? t.ownerDocument.body : t;
              }
              for (Qt = vn(t.firstChild), Ee = e, Rt = !0, zi = null, gn = !0, a = fy(
                e,
                null,
                s,
                a
              ), e.child = a; a; )
                a.flags = a.flags & -3 | 134221824, a = a.sibling;
            }
          else {
            if (va(), s === l) {
              e = pi(
                t,
                e,
                a
              );
              break t;
            }
            ge(t, e, s, a);
          }
          e = e.child;
        }
        return e;
      case 26:
        return vr(t, e), t === null ? (a = X0(
          e.type,
          null,
          e.pendingProps,
          null
        )) ? e.memoizedState = a : Rt || (e.stateNode = C0(
          e.type,
          e.pendingProps,
          Un.current,
          e
        )) : e.memoizedState = X0(
          e.type,
          t.memoizedProps,
          e.pendingProps,
          t.memoizedState
        ), null;
      case 27:
        return Ec(e), t === null && Rt && (s = e.stateNode = G0(
          e.type,
          e.pendingProps,
          Un.current
        ), Ee = e, gn = !0, l = Qt, Qi(e.type) ? (Kd = l, Qt = vn(s.firstChild)) : Qt = l), ge(
          t,
          e,
          e.pendingProps.children,
          a
        ), vr(t, e), t === null && (e.flags |= 4194304), e.child;
      case 5:
        return t === null && Rt && ((l = s = Qt) && (s = yw(
          s,
          e.type,
          e.pendingProps,
          gn
        ), s !== null ? (e.stateNode = s, Ee = e, Qt = vn(s.firstChild), gn = !1, l = !0) : l = !1), l || ji(e)), Ec(e), l = e.type, c = e.pendingProps, p = t !== null ? t.memoizedProps : null, s = c.children, Ud(l, c) ? s = null : p !== null && Ud(l, p) && (e.flags |= 32), e.memoizedState !== null && (l = Cf(
          t,
          e,
          dC,
          null,
          null,
          a
        ), Lr._currentValue = l), vr(t, e), ge(t, e, s, a), e.child;
      case 6:
        return t === null && Rt && ((t = a = Qt) && (a = vw(
          a,
          e.pendingProps,
          gn
        ), a !== null ? (e.stateNode = a, Ee = e, Qt = null, t = !0) : t = !1), t || ji(e)), null;
      case 13:
        return yv(t, e, a);
      case 4:
        return kn(
          e,
          e.stateNode.containerInfo
        ), s = e.pendingProps, t === null ? e.child = wa(
          e,
          null,
          s,
          a
        ) : ge(t, e, s, a), e.child;
      case 11:
        return lv(
          t,
          e,
          e.type,
          e.pendingProps,
          a
        );
      case 7:
        return s = e.pendingProps, vr(t, e), ge(t, e, s, a), e.child;
      case 8:
        return ge(
          t,
          e,
          e.pendingProps.children,
          a
        ), e.child;
      case 12:
        return ge(
          t,
          e,
          e.pendingProps.children,
          a
        ), e.child;
      case 10:
        return Sv(t, e, a);
      case 9:
        return l = e.type._context, s = e.pendingProps.children, xa(e), l = Re(l), s = s(l), e.flags |= 1, ge(t, e, s, a), e.child;
      case 14:
        return uv(
          t,
          e,
          e.type,
          e.pendingProps,
          a
        );
      case 15:
        return cv(
          t,
          e,
          e.type,
          e.pendingProps,
          a
        );
      case 19:
        return Qf(t, e, a);
      case 31:
        return xC(t, e, a);
      case 22:
        return fv(
          t,
          e,
          a,
          e.pendingProps
        );
      case 24:
        return xa(e), s = Re(ce), t === null ? (l = mf(), l === null && (l = Zt, c = df(), l.pooledCache = c, c.refCount++, c !== null && (l.pooledCacheLanes |= a), l = c), e.memoizedState = { parent: s, cache: l }, gf(e), Vi(e, ce, l)) : ((t.lanes & a) !== 0 && (yf(t, e), Hs(e, null, null, a), ks()), l = t.memoizedState, c = e.memoizedState, l.parent !== s ? (l = { parent: s, cache: s }, e.memoizedState = l, e.lanes === 0 && (e.memoizedState = e.updateQueue.baseState = l), Vi(e, ce, s)) : (s = c.cache, Vi(e, ce, s), s !== l.cache && ff(
          e,
          [ce],
          a,
          !0
        ))), ge(
          t,
          e,
          e.pendingProps.children,
          a
        ), e.child;
      case 30:
        return e.stateNode === null && (e.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), s = e.pendingProps, s.name != null && s.name !== "auto" ? e.flags |= t === null ? 18882560 : 18874368 : Rt && sl(e), t !== null && t.memoizedProps.name !== s.name ? e.flags |= 4194816 : vr(t, e), ge(t, e, s.children, a), e.child;
      case 29:
        throw e.pendingProps;
    }
    throw Error(o(156, e.tag));
  }
  function gi(t) {
    t.flags |= 4;
  }
  function $f(t, e, a, s, l) {
    var c;
    if ((c = (t.mode & 32) !== 0) && (c = a === null ? Q0(e, s) : Q0(e, s) && (s.src !== a.src || s.srcSet !== a.srcSet)), c) {
      if (t.flags |= 16777216, (l & 335544128) === l)
        if (t.stateNode.complete) t.flags |= 8192;
        else if (n0()) t.flags |= 8192;
        else
          throw Ca = hl, pf;
    } else t.flags &= -16777217;
  }
  function Tv(t, e) {
    if (e.type !== "stylesheet" || (e.state.loading & 4) !== 0)
      t.flags &= -16777217;
    else if (t.flags |= 16777216, !J0(e))
      if (n0()) t.flags |= 8192;
      else
        throw Ca = hl, pf;
  }
  function Nl(t, e) {
    e !== null && (t.flags |= 4), t.flags & 16384 && (e = t.tag !== 22 ? Qp() : 536870912, t.lanes |= e, Er |= e);
  }
  function Xs(t, e) {
    if (!Rt)
      switch (t.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var a = t.tail, s = null; a !== null; )
            a.alternate !== null && (s = a), a = a.sibling;
          s === null ? e || t.tail === null ? t.tail = null : t.tail.sibling = null : s.sibling = null;
          break;
        default:
          for (e = t.tail, a = null; e !== null; )
            e.alternate !== null && (a = e), e = e.sibling;
          a === null ? t.tail = null : a.sibling = null;
      }
  }
  function Jt(t) {
    var e = t.alternate !== null && t.alternate.child === t.child, a = 0, s = 0;
    if (e)
      for (var l = t.child; l !== null; )
        a |= l.lanes | l.childLanes, s |= l.subtreeFlags & 1206910976, s |= l.flags & 1206910976, l.return = t, l = l.sibling;
    else
      for (l = t.child; l !== null; )
        a |= l.lanes | l.childLanes, s |= l.subtreeFlags, s |= l.flags, l.return = t, l = l.sibling;
    return t.subtreeFlags |= s, t.childLanes = a, e;
  }
  function AC(t, e, a) {
    var s = e.pendingProps;
    switch (of(e), e.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Jt(e), null;
      case 1:
        return Jt(e), null;
      case 3:
        return a = e.stateNode, s = null, t !== null && (s = t.memoizedState.cache), e.memoizedState.cache !== s && (e.flags |= 2048), di(ce), Za(), a.pendingContext && (a.context = a.pendingContext, a.pendingContext = null), (t === null || t.child === null) && (fr(e) ? gi(e) : t === null || t.memoizedState.isDehydrated && (e.flags & 256) === 0 || (e.flags |= 1024, uf())), Jt(e), null;
      case 26:
        var l = e.type, c = e.memoizedState;
        return t === null ? (gi(e), c !== null ? (Jt(e), Tv(e, c)) : (Jt(e), $f(
          e,
          l,
          null,
          s,
          a
        ))) : c ? c !== t.memoizedState ? (gi(e), Jt(e), Tv(e, c)) : (Jt(e), e.flags &= -16777217) : (t = t.memoizedProps, t !== s && gi(e), Jt(e), $f(
          e,
          l,
          t,
          s,
          a
        )), null;
      case 27:
        if (Bo(e), a = Un.current, l = e.type, t !== null && e.stateNode != null)
          t.memoizedProps !== s && gi(e);
        else {
          if (!s) {
            if (e.stateNode === null)
              throw Error(o(166));
            return Jt(e), e.subtreeFlags &= -33554433, null;
          }
          t = Ve.current, fr(e) ? ty(e) : (t = G0(l, s, a), e.stateNode = t, gi(e));
        }
        return Jt(e), e.subtreeFlags &= -33554433, null;
      case 5:
        if (Bo(e), l = e.type, t !== null && e.stateNode != null)
          t.memoizedProps !== s && gi(e);
        else {
          if (!s) {
            if (e.stateNode === null)
              throw Error(o(166));
            return Jt(e), e.subtreeFlags &= -33554433, null;
          }
          if (c = Ve.current, fr(e))
            ty(e);
          else {
            var p = io(
              Un.current
            );
            switch (c) {
              case 1:
                c = p.createElementNS(
                  "http://www.w3.org/2000/svg",
                  l
                );
                break;
              case 2:
                c = p.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  l
                );
                break;
              default:
                switch (l) {
                  case "svg":
                    c = p.createElementNS(
                      "http://www.w3.org/2000/svg",
                      l
                    );
                    break;
                  case "math":
                    c = p.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      l
                    );
                    break;
                  case "script":
                    c = p.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof s.is == "string" ? p.createElement("select", {
                      is: s.is
                    }) : p.createElement("select"), s.multiple ? c.multiple = !0 : s.size && (c.size = s.size);
                    break;
                  default:
                    c = typeof s.is == "string" ? p.createElement(l, { is: s.is }) : p.createElement(l);
                }
            }
            c[De] = e, c[Pe] = s;
            t: for (p = e.child; p !== null; ) {
              if (p.tag === 5 || p.tag === 6)
                c.appendChild(p.stateNode);
              else if (p.tag !== 4 && p.tag !== 27 && p.child !== null) {
                p.child.return = p, p = p.child;
                continue;
              }
              if (p === e) break t;
              for (; p.sibling === null; ) {
                if (p.return === null || p.return === e)
                  break t;
                p = p.return;
              }
              p.sibling.return = p.return, p = p.sibling;
            }
            e.stateNode = c;
            t: switch (Ne(c, l, s), l) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                s = !!s.autoFocus;
                break t;
              case "img":
                s = !0;
                break t;
              default:
                s = !1;
            }
            s && gi(e);
          }
        }
        return Jt(e), e.subtreeFlags &= -33554433, $f(
          e,
          e.type,
          t === null ? null : t.memoizedProps,
          e.pendingProps,
          a
        ), null;
      case 6:
        if (t && e.stateNode != null)
          t.memoizedProps !== s && gi(e);
        else {
          if (typeof s != "string" && e.stateNode === null)
            throw Error(o(166));
          if (t = Un.current, fr(e)) {
            if (t = e.stateNode, a = e.memoizedProps, s = null, l = Ee, l !== null)
              switch (l.tag) {
                case 27:
                case 5:
                  s = l.memoizedProps;
              }
            t[De] = e, t = !!(t.nodeValue === a || s !== null && s.suppressHydrationWarning === !0 || x0(t.nodeValue, a)), t || ji(e, !0);
          } else
            t = io(t).createTextNode(
              s
            ), t[De] = e, e.stateNode = t;
        }
        return Jt(e), null;
      case 31:
        if (a = e.memoizedState, t === null || t.memoizedState !== null) {
          if (s = fr(e), a !== null) {
            if (t === null) {
              if (!s) throw Error(o(318));
              if (t = e.memoizedState, t = t !== null ? t.dehydrated : null, !t) throw Error(o(557));
              t[De] = e;
            } else
              va(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            Jt(e), t = !1;
          } else
            a = uf(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = a), t = !0;
          if (!t)
            return e.flags & 256 ? (tn(e), e) : (tn(e), null);
          if ((e.flags & 128) !== 0)
            throw Error(o(558));
        }
        return Jt(e), null;
      case 13:
        if (s = e.memoizedState, t === null || t.memoizedState !== null && t.memoizedState.dehydrated !== null) {
          if (l = fr(e), s !== null && s.dehydrated !== null) {
            if (t === null) {
              if (!l) throw Error(o(318));
              if (l = e.memoizedState, l = l !== null ? l.dehydrated : null, !l) throw Error(o(317));
              l[De] = e;
            } else
              va(), (e.flags & 128) === 0 && (e.memoizedState = null), e.flags |= 4;
            Jt(e), l = !1;
          } else
            l = uf(), t !== null && t.memoizedState !== null && (t.memoizedState.hydrationErrors = l), l = !0;
          if (!l)
            return e.flags & 256 ? (tn(e), e) : (tn(e), null);
        }
        return tn(e), (e.flags & 128) !== 0 ? (e.lanes = a, e) : (a = s !== null, t = t !== null && t.memoizedState !== null, a && (s = e.child, l = null, s.alternate !== null && s.alternate.memoizedState !== null && s.alternate.memoizedState.cachePool !== null && (l = s.alternate.memoizedState.cachePool.pool), c = null, s.memoizedState !== null && s.memoizedState.cachePool !== null && (c = s.memoizedState.cachePool.pool), c !== l && (s.flags |= 2048)), a !== t && a && (e.child.flags |= 8192), Nl(e, e.updateQueue), Jt(e), null);
      case 4:
        return Za(), t === null && zd(e.stateNode.containerInfo), e.flags |= 67108864, Jt(e), null;
      case 10:
        return di(e.type), Jt(e), null;
      case 19:
        if (Ef(e), s = e.memoizedState, s === null) return Jt(e), null;
        if (l = (e.flags & 128) !== 0, c = s.rendering, c === null)
          if (l) Xs(s, !1);
          else {
            if (re !== 0 || t !== null && (t.flags & 128) !== 0)
              for (t = e.child; t !== null; ) {
                if (c = yl(t), c !== null) {
                  for (e.flags |= 128, Xs(s, !1), t = c.updateQueue, e.updateQueue = t, Nl(e, t), e.subtreeFlags = 0, t = a, a = e.child; a !== null; )
                    Zg(a, t), a = a.sibling;
                  return Ps(
                    e,
                    Oe.current & 1 | 2
                  ), Rt && ci(e, s.treeForkCount), e.child;
                }
                t = t.sibling;
              }
            s.tail !== null && Ze() > Yl && (e.flags |= 128, l = !0, Xs(s, !1), e.lanes = 4194304);
          }
        else {
          if (!l)
            if (t = yl(c), t !== null) {
              if (e.flags |= 128, l = !0, t = t.updateQueue, e.updateQueue = t, Nl(e, t), Xs(s, !0), s.tail === null && s.tailMode !== "collapsed" && s.tailMode !== "visible" && !c.alternate && !Rt)
                return Jt(e), null;
            } else
              2 * Ze() - s.renderingStartTime > Yl && a !== 536870912 && (e.flags |= 128, l = !0, Xs(s, !1), e.lanes = 4194304);
          s.isBackwards ? (c.sibling = e.child, e.child = c) : (t = s.last, t !== null ? t.sibling = c : e.child = c, s.last = c);
        }
        if (s.tail !== null) {
          t = s.tail;
          t: {
            for (a = t; a !== null; ) {
              if (a.alternate !== null) {
                a = !1;
                break t;
              }
              a = a.sibling;
            }
            a = !0;
          }
          return s.rendering = t, s.tail = t.sibling, s.renderingStartTime = Ze(), t.sibling = null, c = Oe.current, c = l ? c & 1 | 2 : c & 1, s.tailMode === "visible" || s.tailMode === "collapsed" || !a || Rt ? Ps(e, c) : (a = c, xt(Me, e), xt(Oe, a), je === null && (je = e)), Rt && ci(e, s.treeForkCount), t;
        }
        return Jt(e), null;
      case 22:
      case 23:
        return tn(e), xf(), s = e.memoizedState !== null, t !== null ? t.memoizedState !== null !== s && (e.flags |= 8192) : s && (e.flags |= 8192), s ? (a & 536870912) !== 0 && (e.flags & 128) === 0 && (Jt(e), e.subtreeFlags & 6 && (e.flags |= 8192)) : Jt(e), a = e.updateQueue, a !== null && Nl(e, a.retryQueue), a = null, t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), s = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (s = e.memoizedState.cachePool.pool), s !== a && (e.flags |= 2048), t !== null && Ft(Ea), null;
      case 24:
        return a = null, t !== null && (a = t.memoizedState.cache), e.memoizedState.cache !== a && (e.flags |= 2048), di(ce), Jt(e), null;
      case 25:
        return null;
      case 30:
        return e.flags |= 33554432, Jt(e), null;
    }
    throw Error(o(156, e.tag));
  }
  function CC(t, e) {
    switch (of(e), e.tag) {
      case 1:
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 3:
        return di(ce), Za(), t = e.flags, (t & 65536) !== 0 && (t & 128) === 0 ? (e.flags = t & -65537 | 128, e) : null;
      case 26:
      case 27:
      case 5:
        return Bo(e), null;
      case 31:
        if (e.memoizedState !== null) {
          if (tn(e), e.alternate === null)
            throw Error(o(340));
          va();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 13:
        if (tn(e), t = e.memoizedState, t !== null && t.dehydrated !== null) {
          if (e.alternate === null)
            throw Error(o(340));
          va();
        }
        return t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 19:
        return Ef(e), t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, t = e.memoizedState, t !== null && (t.rendering = null, t.tail = null), e.flags |= 4, e) : null;
      case 4:
        return Za(), null;
      case 10:
        return di(e.type), null;
      case 22:
      case 23:
        return tn(e), xf(), t !== null && Ft(Ea), t = e.flags, t & 65536 ? (e.flags = t & -65537 | 128, e) : null;
      case 24:
        return di(ce), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Ev(t, e) {
    switch (of(e), e.tag) {
      case 3:
        di(ce), Za();
        break;
      case 26:
      case 27:
      case 5:
        Bo(e);
        break;
      case 4:
        Za();
        break;
      case 31:
        e.memoizedState !== null && tn(e);
        break;
      case 13:
        tn(e);
        break;
      case 19:
        Ef(e);
        break;
      case 10:
        di(e.type);
        break;
      case 22:
      case 23:
        tn(e), xf(), t !== null && Ft(Ea);
        break;
      case 24:
        di(ce);
    }
  }
  function Ks(t, e) {
    try {
      var a = e.updateQueue, s = a !== null ? a.lastEffect : null;
      if (s !== null) {
        var l = s.next;
        a = l;
        do {
          if ((a.tag & t) === t) {
            s = void 0;
            var c = a.create, p = a.inst;
            s = c(), p.destroy = s;
          }
          a = a.next;
        } while (a !== l);
      }
    } catch (S) {
      qt(e, e.return, S);
    }
  }
  function qi(t, e, a) {
    try {
      var s = e.updateQueue, l = s !== null ? s.lastEffect : null;
      if (l !== null) {
        var c = l.next;
        s = c;
        do {
          if ((s.tag & t) === t) {
            var p = s.inst, S = p.destroy;
            if (S !== void 0) {
              p.destroy = void 0, l = e;
              var R = a, B = S;
              try {
                B();
              } catch (X) {
                qt(
                  l,
                  R,
                  X
                );
              }
            }
          }
          s = s.next;
        } while (s !== c);
      }
    } catch (X) {
      qt(e, e.return, X);
    }
  }
  function Av(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var a = t.stateNode;
      try {
        hy(e, a);
      } catch (s) {
        qt(t, t.return, s);
      }
    }
  }
  function Cv(t, e, a) {
    a.props = Ra(
      t.type,
      t.memoizedProps
    ), a.state = t.memoizedState;
    try {
      a.componentWillUnmount();
    } catch (s) {
      qt(t, e, s);
    }
  }
  function qn(t, e) {
    try {
      var a = t.ref;
      if (a !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var s = t.stateNode;
            break;
          case 30:
            var l = t.stateNode, c = oi(t.memoizedProps, l);
            (l.ref === null || l.ref.name !== c) && (l.ref = N0(c)), s = l.ref;
            break;
          case 7:
            if (t.stateNode === null) {
              var p = new sn(t);
              m(
                t.child,
                !1,
                pw,
                p,
                void 0,
                void 0
              ), t.stateNode = p;
            }
            s = t.stateNode;
            break;
          default:
            s = t.stateNode;
        }
        typeof a == "function" ? t.refCleanup = a(s) : a.current = s;
      }
    } catch (S) {
      qt(t, e, S);
    }
  }
  function _e(t, e) {
    var a = t.ref, s = t.refCleanup;
    if (a !== null)
      if (typeof s == "function")
        try {
          s();
        } catch (l) {
          qt(t, e, l);
        } finally {
          t.refCleanup = null, t = t.alternate, t != null && (t.refCleanup = null);
        }
      else if (typeof a == "function")
        try {
          a(null);
        } catch (l) {
          qt(t, e, l);
        }
      else a.current = null;
  }
  function zl(t, e) {
    if ((t.tag === 5 || t.tag === 27 || t.tag === 6) && t.alternate === null && e !== null)
      for (var a = 0; a < e.length; a++)
        U0(
          t.stateNode,
          e[a]
        );
  }
  function wv(t) {
    for (var e = t.return; e !== null && (td(e) && U0(t.stateNode, e.stateNode), !Wf(e)); )
      e = e.return;
  }
  function Fs(t) {
    for (var e = t.return; e !== null && (td(e) && gw(t.stateNode, e.stateNode), !Wf(e)); )
      e = e.return;
  }
  function Wf(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function td(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function ed(t) {
    var e = t.type, a = t.memoizedProps, s = t.stateNode;
    try {
      t: switch (e) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          a.autoFocus && s.focus();
          break t;
        case "img":
          a.src ? s.src = a.src : a.srcSet && (s.srcset = a.srcSet);
      }
    } catch (l) {
      qt(t, t.return, l);
    }
  }
  function nd(t, e, a) {
    try {
      var s = t.stateNode;
      JC(s, t.type, a, e), s[Pe] = e;
    } catch (l) {
      qt(t, t.return, l);
    }
  }
  function Dv(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 26 || t.tag === 27 && Qi(t.type) || t.tag === 4;
  }
  function id(t) {
    t: for (; ; ) {
      for (; t.sibling === null; ) {
        if (t.return === null || Dv(t.return)) return null;
        t = t.return;
      }
      for (t.sibling.return = t.return, t = t.sibling; t.tag !== 5 && t.tag !== 6 && t.tag !== 18; ) {
        if (t.tag === 27 && Qi(t.type) || t.flags & 2 || t.child === null || t.tag === 4) continue t;
        t.child.return = t, t = t.child;
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function ad(t, e, a, s) {
    var l = t.tag;
    if (l === 5 || l === 6)
      l = t.stateNode, e ? (a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a).insertBefore(l, e) : (e = a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a, e.appendChild(l), a = a._reactRootContainer, a != null || e.onclick !== null || (e.onclick = Hn)), zl(t, s), Bt = !0;
    else if (l !== 4 && (l === 27 && (zl(t, s), s = null, Qi(t.type) && (a = t.stateNode, e = null)), t = t.child, t !== null))
      for (ad(
        t,
        e,
        a,
        s
      ), t = t.sibling; t !== null; )
        ad(
          t,
          e,
          a,
          s
        ), t = t.sibling;
  }
  function jl(t, e, a, s) {
    var l = t.tag;
    if (l === 5 || l === 6)
      l = t.stateNode, e ? a.insertBefore(l, e) : a.appendChild(l), zl(t, s), Bt = !0;
    else if (l !== 4 && (l === 27 && (zl(t, s), s = null, Qi(t.type) && (a = t.stateNode)), t = t.child, t !== null))
      for (jl(
        t,
        e,
        a,
        s
      ), t = t.sibling; t !== null; )
        jl(
          t,
          e,
          a,
          s
        ), t = t.sibling;
  }
  function Rv(t) {
    var e = t.stateNode, a = t.memoizedProps;
    try {
      for (var s = t.type, l = e.attributes; l.length; )
        e.removeAttributeNode(l[0]);
      Ne(e, s, a), e[De] = t, e[Pe] = a;
    } catch (c) {
      qt(t, t.return, c);
    }
  }
  var Vl = !1, en = null;
  function Mv(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (Vl = !0);
  }
  var Yn = null;
  function Ov() {
    var t = Yn;
    return Yn = null, t;
  }
  var qe = 0;
  function br(t, e, a, s, l) {
    return qe = 0, _v(
      t.child,
      e,
      a,
      s,
      l
    );
  }
  function _v(t, e, a, s, l) {
    for (var c = !1; t !== null; ) {
      if (t.tag === 5) {
        var p = t.stateNode;
        if (s !== null) {
          var S = Pd(p);
          s.push(S), S.view && (c = !0);
        } else
          c || Pd(p).view && (c = !0);
        Vl = !0, O0(
          p,
          qe === 0 ? e : e + "_" + qe,
          a
        ), qe++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && l || _v(
        t.child,
        e,
        a,
        s,
        l
      ) && (c = !0));
      t = t.sibling;
    }
    return c;
  }
  function In(t, e) {
    for (; t !== null; )
      t.tag === 5 ? _0(t.stateNode, t.memoizedProps) : (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && e || In(
        t.child,
        e
      )), t = t.sibling;
  }
  function Ll(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null; ) {
        if ((t.tag !== 22 || t.memoizedState === null) && (Ll(t), t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === "auto")
            throw Error(o(544));
          var a = e.name;
          e = li(e.default, e.share), e !== "none" && (br(
            t,
            a,
            e,
            null,
            !1
          ) || In(t.child, !1));
        }
        t = t.sibling;
      }
  }
  function rd(t, e) {
    if (t.tag === 30) {
      var a = t.stateNode, s = t.memoizedProps, l = oi(s, a), c = li(
        s.default,
        a.paired ? s.share : s.enter
      );
      c !== "none" ? br(t, l, c, null, !1) ? (Ll(t), a.paired || e || Dr(t, s.onEnter)) : In(t.child, !1) : Ll(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        rd(t, e), t = t.sibling;
    else Ll(t);
  }
  function sd(t) {
    if (en !== null && en.size !== 0) {
      var e = en;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null; ) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var a = t.memoizedProps, s = a.name;
              if (s != null && s !== "auto") {
                var l = e.get(s);
                if (l !== void 0) {
                  var c = li(
                    a.default,
                    a.share
                  );
                  if (c !== "none" && (br(
                    t,
                    s,
                    c,
                    null,
                    !1
                  ) ? (c = t.stateNode, l.paired = c, c.paired = l, Dr(t, a.onShare)) : In(t.child, !1)), e.delete(s), e.size === 0) break;
                }
              }
            }
            sd(t);
          }
          t = t.sibling;
        }
    }
  }
  function od(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps, a = oi(e, t.stateNode), s = en !== null ? en.get(a) : void 0, l = li(
        e.default,
        s !== void 0 ? e.share : e.exit
      );
      l !== "none" && (br(t, a, l, null, !1) ? s !== void 0 ? (l = t.stateNode, s.paired = l, l.paired = s, en.delete(a), Dr(t, e.onShare)) : Dr(t, e.onExit) : In(t.child, !1)), en !== null && sd(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        od(t), t = t.sibling;
    else
      en !== null && sd(t);
  }
  function Nv(t) {
    for (t = t.child; t !== null; ) {
      if (t.tag === 30) {
        var e = t.memoizedProps, a = oi(e, t.stateNode);
        e = li(e.default, e.update), t.flags &= -5, e !== "none" && br(
          t,
          a,
          e,
          t.memoizedState = [],
          !1
        );
      } else
        (t.subtreeFlags & 33554432) !== 0 && Nv(t);
      t = t.sibling;
    }
  }
  function ld(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null; ) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && (e.paired = null, In(t.child, !1));
          }
          ld(t);
        }
        t = t.sibling;
      }
  }
  function Bl(t) {
    if (t.tag === 30)
      t.stateNode.paired = null, In(t.child, !1), ld(t);
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null; )
        Bl(t), t = t.sibling;
    else ld(t);
  }
  function zv(t) {
    for (t = t.child; t !== null; )
      t.tag === 30 ? In(t.child, !1) : (t.subtreeFlags & 33554432) !== 0 && zv(t), t = t.sibling;
  }
  function ud(t, e, a, s, l, c, p) {
    for (var S = !1; e !== null; ) {
      if (e.tag === 5) {
        var R = e.stateNode;
        if (c !== null && qe < c.length) {
          var B = c[qe], X = Pd(R);
          (B.view || X.view) && (S = !0);
          var $;
          if ($ = (t.flags & 4) === 0)
            if (X.clip) $ = !0;
            else {
              $ = B.rect;
              var V = X.rect;
              $ = $.y !== V.y || $.x !== V.x || $.height !== V.height || $.width !== V.width;
            }
          $ && (t.flags |= 4), X.abs ? X = !B.abs : (B = B.rect, X = X.rect, X = B.height !== X.height || B.width !== X.width), X && (t.flags |= 32);
        } else t.flags |= 32;
        (t.flags & 4) !== 0 && O0(
          R,
          qe === 0 ? a : a + "_" + qe,
          l
        ), S && (t.flags & 4) !== 0 || (Yn === null && (Yn = []), Yn.push(
          R,
          qe === 0 ? s : s + "_" + qe,
          e.memoizedProps
        )), qe++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && p ? t.flags |= e.flags & 32 : ud(
        t,
        e.child,
        a,
        s,
        l,
        c,
        p
      ) && (S = !0));
      e = e.sibling;
    }
    return S;
  }
  function jv(t, e) {
    for (t = t.child; t !== null; ) {
      if (t.tag === 30) {
        var a = t.memoizedProps, s = t.stateNode, l = oi(a, s), c = li(a.default, a.update), p;
        p = t.memoizedState, t.memoizedState = null, s = t;
        var S = t.child;
        qe = 0, l = ud(
          s,
          S,
          l,
          l,
          c,
          p,
          !1
        ), (t.flags & 4) !== 0 && l && Dr(t, a.onUpdate);
      } else
        (t.subtreeFlags & 33554432) !== 0 && jv(t);
      t = t.sibling;
    }
  }
  var Ae = !1, Pt = !1, Xn = !1, cd = !1, Vv = typeof WeakSet == "function" ? WeakSet : Set, Ce = null, Kn = !1, Zs = !1, Ul = !1, fd = !1;
  function wC(t, e, a) {
    if (t = t.containerInfo, Ld = Br, t = kg(t), Qc(t)) {
      if ("selectionStart" in t)
        var s = {
          start: t.selectionStart,
          end: t.selectionEnd
        };
      else
        t: {
          s = (s = t.ownerDocument) && s.defaultView || window;
          var l = s.getSelection && s.getSelection();
          if (l && l.rangeCount !== 0) {
            s = l.anchorNode;
            var c = l.anchorOffset, p = l.focusNode;
            l = l.focusOffset;
            try {
              s.nodeType, p.nodeType;
            } catch {
              s = null;
              break t;
            }
            var S = 0, R = -1, B = -1, X = 0, $ = 0, V = t, Y = null;
            e: for (; ; ) {
              for (var st; V !== s || c !== 0 && V.nodeType !== 3 || (R = S + c), V !== p || l !== 0 && V.nodeType !== 3 || (B = S + l), V.nodeType === 3 && (S += V.nodeValue.length), (st = V.firstChild) !== null; )
                Y = V, V = st;
              for (; ; ) {
                if (V === t) break e;
                if (Y === s && ++X === c && (R = S), Y === p && ++$ === l && (B = S), (st = V.nextSibling) !== null) break;
                V = Y, Y = V.parentNode;
              }
              V = st;
            }
            s = R === -1 || B === -1 ? null : { start: R, end: B };
          } else s = null;
        }
      s = s || { start: 0, end: 0 };
    } else s = null;
    for (Bd = { focusedElem: t, selectionRange: s }, Br = !1, a = (a & 335544064) === a, Ce = e, e = a ? 9270 : 1024; Ce !== null; ) {
      if (t = Ce, a && (s = t.deletions, s !== null))
        for (c = 0; c < s.length; c++)
          a && od(s[c]);
      if (t.alternate === null && (t.flags & 2) !== 0)
        a && Mv(t), kl(a);
      else {
        if (t.tag === 22) {
          if (s = t.alternate, t.memoizedState !== null) {
            s !== null && s.memoizedState === null && a && od(s), kl(a);
            continue;
          } else if (s !== null && s.memoizedState !== null) {
            a && Mv(t), kl(a);
            continue;
          }
        }
        s = t.child, (t.subtreeFlags & e) !== 0 && s !== null ? (s.return = t, Ce = s) : (a && Nv(t), kl(a));
      }
    }
    en = null;
  }
  function kl(t) {
    for (; Ce !== null; ) {
      var e = Ce, a = t, s = e.alternate, l = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((l & 1024) !== 0 && s !== null) {
            a = void 0, l = s.memoizedProps, s = s.memoizedState;
            var c = e.stateNode;
            try {
              var p = Ra(
                e.type,
                l
              );
              a = c.getSnapshotBeforeUpdate(
                p,
                s
              ), c.__reactInternalSnapshotBeforeUpdate = a;
            } catch (S) {
              qt(e, e.return, S);
            }
          }
          break;
        case 3:
          if ((l & 1024) !== 0) {
            if (s = e.stateNode.containerInfo, a = s.nodeType, a === 9)
              Yd(s);
            else if (a === 1)
              switch (s.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Yd(s);
                  break;
                default:
                  s.textContent = "";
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
          a && s !== null && (a = oi(
            s.memoizedProps,
            s.stateNode
          ), l = e.memoizedProps, l = li(l.default, l.update), l !== "none" && br(
            s,
            a,
            l,
            s.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((l & 1024) !== 0) throw Error(o(163));
      }
      if (s = e.sibling, s !== null) {
        s.return = e.return, Ce = s;
        break;
      }
      Ce = e.return;
    }
  }
  function Lv(t, e, a) {
    var s = a.flags;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        Fn(t, a), s & 4 && Ks(5, a);
        break;
      case 1:
        if (Fn(t, a), s & 4)
          if (t = a.stateNode, e === null)
            try {
              t.componentDidMount();
            } catch (p) {
              qt(a, a.return, p);
            }
          else {
            var l = Ra(
              a.type,
              e.memoizedProps
            );
            e = e.memoizedState;
            try {
              t.componentDidUpdate(
                l,
                e,
                t.__reactInternalSnapshotBeforeUpdate
              );
            } catch (p) {
              qt(
                a,
                a.return,
                p
              );
            }
          }
        s & 64 && Av(a), s & 512 && qn(a, a.return);
        break;
      case 3:
        if (Fn(t, a), s & 64 && (t = a.updateQueue, t !== null)) {
          if (e = null, a.child !== null)
            switch (a.child.tag) {
              case 27:
              case 5:
                e = a.child.stateNode;
                break;
              case 1:
                e = a.child.stateNode;
            }
          try {
            hy(t, e);
          } catch (p) {
            qt(a, a.return, p);
          }
        }
        break;
      case 27:
        e === null && s & 4 && Rv(a);
      case 26:
      case 5:
        Fn(t, a), e === null && s & 4 && ed(a), s & 512 && qn(a, a.return);
        break;
      case 12:
        Fn(t, a);
        break;
      case 31:
        Fn(t, a), s & 4 && Hv(t, a);
        break;
      case 13:
        Fn(t, a), s & 4 && Pv(t, a), s & 64 && (t = a.memoizedState, t !== null && (t = t.dehydrated, t !== null && (a = UC.bind(
          null,
          a
        ), bw(t, a))));
        break;
      case 22:
        if (s = a.memoizedState !== null || Ae, !s) {
          var c = e !== null && e.memoizedState !== null || Pt;
          e = Ae, l = Pt, Ae = s, (Pt = c) && !l ? (s = 2, (a.subtreeFlags & 8772) !== 0 && (s |= 1), wn(
            t,
            a,
            s
          )) : Fn(t, a), Ae = e, Pt = l;
        }
        break;
      case 30:
        Fn(t, a), s & 512 && qn(a, a.return);
        break;
      case 7:
        s & 512 && qn(a, a.return);
      default:
        Fn(t, a);
    }
  }
  function dd(t, e) {
    for (t = t.child; t !== null; )
      Bv(t, e), t = t.sibling;
  }
  function Bv(t, e) {
    switch (t.tag) {
      case 5:
      case 26:
        try {
          var a = t.stateNode;
          if (e) {
            var s = a.style;
            typeof s.setProperty == "function" ? s.setProperty("display", "none", "important") : s.display = "none";
          } else {
            var l = t.stateNode, c = t.memoizedProps.style, p = c != null && c.hasOwnProperty("display") ? c.display : null;
            l.style.display = p == null || typeof p == "boolean" ? "" : ("" + p).trim();
          }
        } catch (R) {
          qt(t, t.return, R);
        }
        hd(t, e);
        break;
      case 6:
        try {
          t.stateNode.nodeValue = e ? "" : t.memoizedProps, Bt = !0;
        } catch (R) {
          qt(t, t.return, R);
        }
        break;
      case 18:
        try {
          var S = t.stateNode;
          e ? M0(S, !0) : M0(t.stateNode, !1);
        } catch (R) {
          qt(t, t.return, R);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && dd(t, e);
        break;
      default:
        dd(t, e);
    }
  }
  function hd(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null; ) {
        t: {
          var a = t, s = e;
          switch (a.tag) {
            case 4:
              Bv(a, s);
              break t;
            case 22:
              a.memoizedState === null && hd(a, s);
              break t;
            default:
              hd(a, s);
          }
        }
        t = t.sibling;
      }
  }
  function Uv(t) {
    var e = t.alternate;
    e !== null && (t.alternate = null, Uv(e)), t.child = null, t.deletions = null, t.sibling = null, t.tag === 5 && (e = t.stateNode, e !== null && Yo(e)), t.stateNode = null, t.return = null, t.dependencies = null, t.memoizedProps = null, t.memoizedState = null, t.pendingProps = null, t.stateNode = null, t.updateQueue = null;
  }
  var Wt = null, Ye = !1;
  function An(t, e, a) {
    for (a = a.child; a !== null; )
      kv(t, e, a), a = a.sibling;
  }
  function kv(t, e, a) {
    if (Qe && typeof Qe.onCommitFiberUnmount == "function")
      try {
        Qe.onCommitFiberUnmount(vs, a);
      } catch {
      }
    switch (a.tag) {
      case 26:
        Pt || _e(a, e), An(
          t,
          e,
          a
        ), a.memoizedState ? a.memoizedState.count-- : a.stateNode && !Pt && (a = a.stateNode, a.parentNode.removeChild(a));
        break;
      case 27:
        Pt || _e(a, e), Fs(a);
        var s = Wt, l = Ye;
        Qi(a.type) && (Wt = a.stateNode, Ye = !1), An(
          t,
          e,
          a
        ), q0(
          a.stateNode,
          a.type,
          a.memoizedProps
        ), Wt = s, Ye = l;
        break;
      case 5:
        Pt || _e(a, e), Fs(a);
      case 6:
        if (a.tag === 6 && Fs(a), s = Wt, l = Ye, Wt = null, An(
          t,
          e,
          a
        ), Wt = s, Ye = l, Wt !== null)
          if (Ye)
            try {
              (Wt.nodeType === 9 ? Wt.body : Wt.nodeName === "HTML" ? Wt.ownerDocument.body : Wt).removeChild(a.stateNode), Bt = !0;
            } catch (c) {
              qt(
                a,
                e,
                c
              );
            }
          else
            try {
              Wt.removeChild(a.stateNode), Bt = !0;
            } catch (c) {
              qt(
                a,
                e,
                c
              );
            }
        break;
      case 18:
        Wt !== null && (Ye ? (t = Wt, R0(
          t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t,
          a.stateNode
        ), Ur(t)) : R0(Wt, a.stateNode));
        break;
      case 4:
        s = Wt, l = Ye, Wt = a.stateNode.containerInfo, Ye = !0, An(
          t,
          e,
          a
        ), Wt = s, Ye = l;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        qi(2, a, e), Pt || qi(4, a, e), An(
          t,
          e,
          a
        );
        break;
      case 1:
        Pt || (_e(a, e), s = a.stateNode, typeof s.componentWillUnmount == "function" && Cv(
          a,
          e,
          s
        )), An(
          t,
          e,
          a
        );
        break;
      case 21:
        An(
          t,
          e,
          a
        );
        break;
      case 22:
        Pt = (s = Pt) || a.memoizedState !== null, An(
          t,
          e,
          a
        ), Pt = s;
        break;
      case 30:
        _e(a, e), An(
          t,
          e,
          a
        );
        break;
      case 7:
        Pt || _e(a, e), An(
          t,
          e,
          a
        );
        break;
      default:
        An(
          t,
          e,
          a
        );
    }
  }
  function Hv(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null))) {
      t = t.dehydrated;
      try {
        Ur(t);
      } catch (a) {
        qt(e, e.return, a);
      }
    }
  }
  function Pv(t, e) {
    if (e.memoizedState === null && (t = e.alternate, t !== null && (t = t.memoizedState, t !== null && (t = t.dehydrated, t !== null))))
      try {
        Ur(t);
      } catch (a) {
        qt(e, e.return, a);
      }
  }
  function DC(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return e === null && (e = t.stateNode = new Vv()), e;
      case 22:
        return t = t.stateNode, e = t._retryCache, e === null && (e = t._retryCache = new Vv()), e;
      default:
        throw Error(o(435, t.tag));
    }
  }
  function Hl(t, e) {
    var a = DC(t);
    e.forEach(function(s) {
      if (!a.has(s)) {
        a.add(s);
        var l = kC.bind(null, t, s);
        s.then(l, l);
      }
    });
  }
  function Ue(t, e, a) {
    var s = e.deletions;
    if (s !== null)
      for (var l = 0; l < s.length; l++) {
        var c = s[l], p = t, S = e, R = S;
        t: for (; R !== null; ) {
          switch (R.tag) {
            case 27:
              if (Qi(R.type)) {
                Wt = R.stateNode, Ye = !1;
                break t;
              }
              break;
            case 5:
              Wt = R.stateNode, Ye = !1;
              break t;
            case 3:
            case 4:
              Wt = R.stateNode.containerInfo, Ye = !0;
              break t;
          }
          R = R.return;
        }
        if (Wt === null) throw Error(o(160));
        kv(p, S, c), Wt = null, Ye = !1, p = c.alternate, p !== null && (p.return = null), c.return = null;
      }
    if (e.subtreeFlags & 13886)
      for (e = e.child; e !== null; )
        Gv(e, t, a), e = e.sibling;
  }
  var Cn = null;
  function Gv(t, e, a) {
    var s = t.alternate, l = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (l & 4 && (s = t.updateQueue, s = s !== null ? s.events : null, s !== null))
          for (var c = 0; c < s.length; c++) {
            var p = s[c];
            p.ref.impl = p.nextImpl;
          }
        Ue(e, t, a), ke(t), l & 4 && (qi(3, t, t.return), Ks(3, t), qi(5, t, t.return));
        break;
      case 1:
        Ue(e, t, a), ke(t), l & 512 && (Pt || s === null || _e(s, s.return)), l & 64 && Ae && (t = t.updateQueue, t !== null && (e = t.callbacks, e !== null && (a = t.shared.hiddenCallbacks, t.shared.hiddenCallbacks = a === null ? e : a.concat(e))));
        break;
      case 26:
        if (c = Cn, Ue(e, t, a), ke(t), l & 512 && (Pt || s === null || _e(s, s.return)), l & 4)
          if (l = s !== null ? s.memoizedState : null, a = t.memoizedState, s === null)
            if (a === null)
              if (t.stateNode === null)
                if (Ae)
                  t.stateNode = C0(
                    t.type,
                    t.memoizedProps,
                    e.containerInfo,
                    t
                  );
                else {
                  t: {
                    e = t.type, a = t.memoizedProps, l = c.ownerDocument || c;
                    e: switch (e) {
                      case "title":
                        s = l.getElementsByTagName("title")[0], (!s || s[xs] || s[De] || s.namespaceURI === "http://www.w3.org/2000/svg" || s.hasAttribute("itemprop")) && (s = l.createElement(e), l.head.insertBefore(
                          s,
                          l.querySelector("head > title")
                        )), Ne(s, e, a), s[De] = t, Te(s), e = s;
                        break t;
                      case "link":
                        if (c = Z0(
                          "link",
                          "href",
                          l
                        ).get(e + (a.href || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("href") === (a.href == null || a.href === "" ? null : a.href) && s.getAttribute("rel") === (a.rel == null ? null : a.rel) && s.getAttribute("title") === (a.title == null ? null : a.title) && s.getAttribute("crossorigin") === (a.crossOrigin == null ? null : a.crossOrigin)) {
                              c.splice(p, 1);
                              break e;
                            }
                        }
                        s = l.createElement(e), Ne(s, e, a), l.head.appendChild(s);
                        break;
                      case "meta":
                        if (c = Z0(
                          "meta",
                          "content",
                          l
                        ).get(e + (a.content || ""))) {
                          for (p = 0; p < c.length; p++)
                            if (s = c[p], s.getAttribute("content") === (a.content == null ? null : "" + a.content) && s.getAttribute("name") === (a.name == null ? null : a.name) && s.getAttribute("property") === (a.property == null ? null : a.property) && s.getAttribute("http-equiv") === (a.httpEquiv == null ? null : a.httpEquiv) && s.getAttribute("charset") === (a.charSet == null ? null : a.charSet)) {
                              c.splice(p, 1);
                              break e;
                            }
                        }
                        s = l.createElement(e), Ne(s, e, a), l.head.appendChild(s);
                        break;
                      default:
                        throw Error(o(468, e));
                    }
                    s[De] = t, Te(s), e = s;
                  }
                  t.stateNode = e;
                }
              else
                Ae || Jd(c, t.type, t.stateNode);
            else
              t.stateNode = F0(
                c,
                a,
                t.memoizedProps
              );
          else
            l !== a ? (l === null ? (e = s.stateNode, e === null || Pt || e.parentNode.removeChild(e)) : l.count--, a === null ? Ae || Jd(c, t.type, t.stateNode) : F0(c, a, t.memoizedProps)) : a === null && t.stateNode !== null && nd(
              t,
              t.memoizedProps,
              s.memoizedProps
            );
        break;
      case 27:
        Ue(e, t, a), ke(t), l & 512 && (Pt || s === null || _e(s, s.return)), s !== null && l & 4 && nd(
          t,
          t.memoizedProps,
          s.memoizedProps
        );
        break;
      case 5:
        if (c = Xn, Xn = !1, Ue(e, t, a), Xn = c, ke(t), l & 512 && (Pt || s === null || _e(s, s.return)), t.flags & 32) {
          e = t.stateNode;
          try {
            er(e, ""), Bt = !0;
          } catch (X) {
            qt(t, t.return, X);
          }
        }
        l & 4 && t.stateNode != null && (e = t.memoizedProps, nd(
          t,
          e,
          s !== null ? s.memoizedProps : e
        )), l & 1024 && (cd = !0);
        break;
      case 6:
        if (Ue(e, t, a), ke(t), l & 4) {
          if (t.stateNode === null)
            throw Error(o(162));
          e = t.memoizedProps, a = t.stateNode;
          try {
            a.nodeValue = e, Bt = !0;
          } catch (X) {
            qt(t, t.return, X);
          }
        }
        break;
      case 3:
        if (Bt = !1, eu = null, c = Cn, Cn = ao(e.containerInfo), Ue(e, t, a), Cn = c, ke(t), l & 4 && s !== null && s.memoizedState.isDehydrated)
          try {
            Ur(e.containerInfo);
          } catch (X) {
            qt(t, t.return, X);
          }
        cd && (cd = !1, qv(t)), Bt = !1;
        break;
      case 4:
        l = Xn, Xn = Ae, s = ug(), c = Cn, Cn = ao(
          t.stateNode.containerInfo
        ), Ue(e, t, a), ke(t), Cn = c, Bt && Zs && (Ul = !0), Bt = s, Xn = l;
        break;
      case 12:
        Ue(e, t, a), ke(t);
        break;
      case 31:
        Ue(e, t, a), ke(t), l & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, Hl(t, e)));
        break;
      case 13:
        Ue(e, t, a), ke(t), t.child.flags & 8192 && t.memoizedState !== null != (s !== null && s.memoizedState !== null) && (ql = Ze()), l & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, Hl(t, e)));
        break;
      case 22:
        c = t.memoizedState !== null, p = s !== null && s.memoizedState !== null;
        var S = Ae, R = Pt, B = Xn;
        Ae = S || c, Xn = B || c, Pt = R || p, Ue(e, t, a), Pt = R, Xn = B, Ae = S, ke(t), l & 8192 && (e = t.stateNode, e._visibility = c ? e._visibility & -2 : e._visibility | 1, !c || s === null || p || Ae || Pt || (e = p || Pt, a = Ae, s = Pt, Ae = c || Ae, Pt = e, Yi(t, 2), Ae = a, Pt = s), !c && Xn || dd(t, c)), l & 4 && (e = t.updateQueue, e !== null && (a = e.retryQueue, a !== null && (e.retryQueue = null, Hl(t, a))));
        break;
      case 19:
        Ue(e, t, a), ke(t), l & 4 && (e = t.updateQueue, e !== null && (t.updateQueue = null, Hl(t, e)));
        break;
      case 30:
        l & 512 && (Pt || s === null || _e(s, s.return)), l = ug(), c = Zs, p = (a & 335544064) === a, S = t.memoizedProps, Zs = p && li(
          S.default,
          S.update
        ) !== "none", Ue(e, t, a), ke(t), p && s !== null && Bt && (t.flags |= 4), Zs = c, Bt = l;
        break;
      case 21:
        break;
      case 7:
        l & 512 && (Pt || s === null || _e(s, s.return)), s && s.stateNode !== null && (s.stateNode._fragmentFiber = t);
      default:
        Ue(e, t, a), ke(t);
    }
  }
  function ke(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var a, s = t.return; s !== null; ) {
          if (Dv(s)) {
            a = s;
            break;
          }
          s = s.return;
        }
        s = null;
        for (var l = t.return; l !== null; ) {
          if (td(l)) {
            var c = l.stateNode;
            s === null ? s = [c] : s.push(c);
          }
          if (Wf(l)) break;
          l = l.return;
        }
        var p = s;
        if (a == null) throw Error(o(160));
        switch (a.tag) {
          case 27:
            var S = a.stateNode, R = id(t);
            jl(
              t,
              R,
              S,
              p
            );
            break;
          case 5:
            var B = a.stateNode;
            a.flags & 32 && (er(B, ""), a.flags &= -33);
            var X = id(t);
            jl(
              t,
              X,
              B,
              p
            );
            break;
          case 3:
          case 4:
            var $ = a.stateNode.containerInfo, V = id(t);
            ad(
              t,
              V,
              $,
              p
            );
            break;
          default:
            throw Error(o(161));
        }
      } catch (Y) {
        qt(t, t.return, Y);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function qv(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null; ) {
        var e = t;
        qv(e), e.tag === 5 && e.flags & 1024 && (e = e.stateNode, Br = !0, e.reset(), Br = !1), t = t.sibling;
      }
  }
  function Sr(t, e) {
    if (e.subtreeFlags & 9270)
      for (e = e.child; e !== null; )
        Yv(e, t), e = e.sibling;
    else jv(e);
  }
  function Yv(t, e) {
    var a = t.alternate;
    if (a === null) rd(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (fd = Kn = !1, Ov(), Sr(e, t), !Kn && !Ul) {
            if (t = Yn, t !== null)
              for (var s = 0; s < t.length; s += 3) {
                a = t[s];
                var l = t[s + 1];
                _0(a, t[s + 2]), a = a.ownerDocument.documentElement, a !== null && a.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + l + ")"
                  }
                );
              }
            t = e.containerInfo, t = t.nodeType === 9 ? t.documentElement : t.ownerDocument.documentElement, t !== null && t.style.viewTransitionName === "" && (t.style.viewTransitionName = "none", t.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), t.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), fd = !0;
          }
          Yn = null;
          break;
        case 5:
          Sr(e, t);
          break;
        case 4:
          s = Kn, Kn = !1, Sr(e, t), Kn && (Ul = !0), Kn = s;
          break;
        case 22:
          t.memoizedState === null && (a.memoizedState !== null ? rd(t, !1) : Sr(e, t));
          break;
        case 30:
          s = Kn, l = Ov(), Kn = !1, Sr(e, t), Kn && (t.flags |= 4);
          var c = t.memoizedProps, p = t.stateNode;
          e = oi(c, p), p = oi(a.memoizedProps, p);
          var S = li(c.default, c.update);
          S === "none" ? e = !1 : (c = a.memoizedState, a.memoizedState = null, a = t.child, qe = 0, e = ud(
            t,
            a,
            e,
            p,
            S,
            c,
            !0
          ), qe !== (c === null ? 0 : c.length) && (t.flags |= 32)), (t.flags & 4) !== 0 && e ? (Dr(
            t,
            t.memoizedProps.onUpdate
          ), Yn = l) : l !== null && (l.push.apply(l, Yn), Yn = l), Kn = (t.flags & 32) !== 0 ? !0 : s;
          break;
        default:
          Sr(e, t);
      }
  }
  function Fn(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null; )
        Lv(t, e.alternate, e), e = e.sibling;
  }
  function Yi(t, e) {
    for (t = t.child; t !== null; ) {
      var a = t, s = e;
      switch (a.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          qi(4, a, a.return), Yi(
            a,
            s
          );
          break;
        case 1:
          _e(a, a.return);
          var l = a.stateNode;
          typeof l.componentWillUnmount == "function" && Cv(
            a,
            a.return,
            l
          ), Yi(
            a,
            s
          );
          break;
        case 27:
          (s & 2) !== 0 && q0(
            a.stateNode,
            a.type,
            a.memoizedProps
          );
        case 5:
          _e(a, a.return), a.tag !== 5 && a.tag !== 27 || Fs(a), Yi(
            a,
            s
          );
          break;
        case 6:
          Fs(a);
          break;
        case 26:
          _e(a, a.return), l = a.stateNode, a.memoizedState !== null || l === null || Pt || l.parentNode.removeChild(l), Yi(
            a,
            s
          );
          break;
        case 22:
          a.memoizedState === null && Yi(
            a,
            s
          );
          break;
        case 30:
          _e(a, a.return), Yi(
            a,
            s
          );
          break;
        case 7:
          _e(a, a.return);
        default:
          Yi(
            a,
            s
          );
      }
      t = t.sibling;
    }
  }
  function wn(t, e, a) {
    for (a = (e.subtreeFlags & 8772) !== 0 ? a : a & -2, e = e.child; e !== null; ) {
      var s = e.alternate, l = t, c = e, p = c.flags, S = (a & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          wn(
            l,
            c,
            a
          ), Ks(4, c);
          break;
        case 1:
          if (wn(
            l,
            c,
            a
          ), s = c, l = s.stateNode, typeof l.componentDidMount == "function")
            try {
              l.componentDidMount();
            } catch (X) {
              qt(s, s.return, X);
            }
          if (s = c, l = s.updateQueue, l !== null) {
            var R = s.stateNode;
            try {
              var B = l.shared.hiddenCallbacks;
              if (B !== null)
                for (l.shared.hiddenCallbacks = null, l = 0; l < B.length; l++)
                  dy(B[l], R);
            } catch (X) {
              qt(s, s.return, X);
            }
          }
          S && p & 64 && Av(c), qn(c, c.return);
          break;
        case 27:
          (a & 2) !== 0 && Rv(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || wv(c), wn(
            l,
            c,
            a
          ), S && s === null && p & 4 && ed(c), qn(c, c.return);
          break;
        case 6:
          wv(c);
          break;
        case 26:
          R = c.stateNode, c.memoizedState !== null || R === null || Ae || Jd(
            ao(R.ownerDocument),
            c.type,
            R
          ), wn(
            l,
            c,
            a
          ), S && s === null && p & 4 && ed(c), qn(c, c.return);
          break;
        case 12:
          wn(
            l,
            c,
            a
          );
          break;
        case 31:
          wn(
            l,
            c,
            a
          ), S && p & 4 && Hv(l, c);
          break;
        case 13:
          wn(
            l,
            c,
            a
          ), S && p & 4 && Pv(l, c);
          break;
        case 22:
          c.memoizedState === null && wn(
            l,
            c,
            a
          ), qn(c, c.return);
          break;
        case 30:
          wn(
            l,
            c,
            a
          ), qn(c, c.return);
          break;
        case 7:
          qn(c, c.return);
        default:
          wn(
            l,
            c,
            a
          );
      }
      e = e.sibling;
    }
  }
  function md(t, e) {
    var a = null;
    t !== null && t.memoizedState !== null && t.memoizedState.cachePool !== null && (a = t.memoizedState.cachePool.pool), t = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (t = e.memoizedState.cachePool.pool), t !== a && (t != null && t.refCount++, a != null && js(a));
  }
  function pd(t, e) {
    t = null, e.alternate !== null && (t = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== t && (e.refCount++, t != null && js(t));
  }
  function yn(t, e, a, s) {
    var l = (a & 335544064) === a;
    if (e.subtreeFlags & (l ? 10262 : 10256))
      for (e = e.child; e !== null; )
        Iv(
          t,
          e,
          a,
          s
        ), e = e.sibling;
    else l && zv(e);
  }
  function Iv(t, e, a, s) {
    var l = (a & 335544064) === a;
    l && e.alternate === null && e.return !== null && e.return.alternate !== null && Bl(e);
    var c = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        yn(
          t,
          e,
          a,
          s
        ), c & 2048 && Ks(9, e);
        break;
      case 1:
        yn(
          t,
          e,
          a,
          s
        );
        break;
      case 3:
        yn(
          t,
          e,
          a,
          s
        ), l && fd && (t = t.containerInfo, t = t.nodeType === 9 ? t.body : t.nodeName === "HTML" ? t.ownerDocument.body : t, t.style.viewTransitionName === "root" && (t.style.viewTransitionName = ""), t = t.ownerDocument.documentElement, t !== null && t.style.viewTransitionName === "none" && (t.style.viewTransitionName = "")), c & 2048 && (c = null, e.alternate !== null && (c = e.alternate.memoizedState.cache), e = e.memoizedState.cache, e !== c && (e.refCount++, c != null && js(c)));
        break;
      case 12:
        if (c & 2048) {
          yn(
            t,
            e,
            a,
            s
          ), c = e.stateNode;
          try {
            var p = e.memoizedProps, S = p.id, R = p.onPostCommit;
            typeof R == "function" && R(
              S,
              e.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (B) {
            qt(e, e.return, B);
          }
        } else
          yn(
            t,
            e,
            a,
            s
          );
        break;
      case 31:
        yn(
          t,
          e,
          a,
          s
        );
        break;
      case 13:
        yn(
          t,
          e,
          a,
          s
        );
        break;
      case 23:
        break;
      case 22:
        p = e.stateNode, S = e.alternate, e.memoizedState !== null ? (l && S !== null && S.memoizedState === null && Bl(S), p._visibility & 2 ? yn(
          t,
          e,
          a,
          s
        ) : Qs(
          t,
          e
        )) : (l && S !== null && S.memoizedState !== null && Bl(e), p._visibility & 2 ? yn(
          t,
          e,
          a,
          s
        ) : (p._visibility |= 2, xr(
          t,
          e,
          a,
          s,
          (e.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && md(S, e);
        break;
      case 24:
        yn(
          t,
          e,
          a,
          s
        ), c & 2048 && pd(e.alternate, e);
        break;
      case 30:
        l && (c = e.alternate, c !== null && (In(c.child, !0), In(e.child, !0))), yn(
          t,
          e,
          a,
          s
        );
        break;
      default:
        yn(
          t,
          e,
          a,
          s
        );
    }
  }
  function xr(t, e, a, s, l) {
    for (l = l && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child; e !== null; ) {
      var c = t, p = e, S = a, R = s, B = p.flags;
      switch (p.tag) {
        case 0:
        case 11:
        case 15:
          xr(
            c,
            p,
            S,
            R,
            l
          ), Ks(8, p);
          break;
        case 23:
          break;
        case 22:
          var X = p.stateNode;
          p.memoizedState !== null ? X._visibility & 2 ? xr(
            c,
            p,
            S,
            R,
            l
          ) : Qs(
            c,
            p
          ) : (X._visibility |= 2, xr(
            c,
            p,
            S,
            R,
            l
          )), l && B & 2048 && md(
            p.alternate,
            p
          );
          break;
        case 24:
          xr(
            c,
            p,
            S,
            R,
            l
          ), l && B & 2048 && pd(p.alternate, p);
          break;
        default:
          xr(
            c,
            p,
            S,
            R,
            l
          );
      }
      e = e.sibling;
    }
  }
  function Qs(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; ) {
        var a = t, s = e, l = s.flags;
        switch (s.tag) {
          case 22:
            Qs(a, s), l & 2048 && md(
              s.alternate,
              s
            );
            break;
          case 24:
            Qs(a, s), l & 2048 && pd(s.alternate, s);
            break;
          default:
            Qs(a, s);
        }
        e = e.sibling;
      }
  }
  var Ma = 8192;
  function Oa(t, e, a) {
    if (t.subtreeFlags & Ma)
      for (t = t.child; t !== null; )
        Xv(
          t,
          e,
          a
        ), t = t.sibling;
  }
  function Xv(t, e, a) {
    switch (t.tag) {
      case 26:
        Oa(
          t,
          e,
          a
        ), t.flags & Ma && (t.memoizedState !== null ? zw(
          a,
          Cn,
          t.memoizedState,
          t.memoizedProps
        ) : (t = t.stateNode, (e & 335544128) === e && W0(a, t)));
        break;
      case 5:
        Oa(
          t,
          e,
          a
        ), t.flags & Ma && (t = t.stateNode, (e & 335544128) === e && W0(a, t));
        break;
      case 3:
      case 4:
        var s = Cn;
        Cn = ao(t.stateNode.containerInfo), Oa(
          t,
          e,
          a
        ), Cn = s;
        break;
      case 22:
        t.memoizedState === null && (s = t.alternate, s !== null && s.memoizedState !== null ? (s = Ma, Ma = 16777216, Oa(
          t,
          e,
          a
        ), Ma = s) : Oa(
          t,
          e,
          a
        ));
        break;
      case 30:
        if ((t.flags & Ma) !== 0 && (s = t.memoizedProps.name, s != null && s !== "auto")) {
          var l = t.stateNode;
          l.paired = null, en === null && (en = /* @__PURE__ */ new Map()), en.set(s, l);
        }
        Oa(
          t,
          e,
          a
        );
        break;
      default:
        Oa(
          t,
          e,
          a
        );
    }
  }
  function Kv(t) {
    var e = t.alternate;
    if (e !== null && (t = e.child, t !== null)) {
      e.child = null;
      do
        e = t.sibling, t.sibling = null, t = e;
      while (t !== null);
    }
  }
  function Js(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var a = 0; a < e.length; a++) {
          var s = e[a];
          Ce = s, Zv(
            s,
            t
          );
        }
      Kv(t);
    }
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        Fv(t), t = t.sibling;
  }
  function Fv(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Js(t), t.flags & 2048 && qi(9, t, t.return);
        break;
      case 3:
        Js(t);
        break;
      case 12:
        Js(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null && e._visibility & 2 && (t.return === null || t.return.tag !== 13) ? (e._visibility &= -3, Pl(t)) : Js(t);
        break;
      default:
        Js(t);
    }
  }
  function Pl(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var a = 0; a < e.length; a++) {
          var s = e[a];
          Ce = s, Zv(
            s,
            t
          );
        }
      Kv(t);
    }
    for (t = t.child; t !== null; ) {
      switch (e = t, e.tag) {
        case 0:
        case 11:
        case 15:
          qi(8, e, e.return), Pl(e);
          break;
        case 22:
          a = e.stateNode, a._visibility & 2 && (a._visibility &= -3, Pl(e));
          break;
        default:
          Pl(e);
      }
      t = t.sibling;
    }
  }
  function Zv(t, e) {
    for (; Ce !== null; ) {
      var a = Ce;
      switch (a.tag) {
        case 0:
        case 11:
        case 15:
          qi(8, a, e);
          break;
        case 23:
        case 22:
          if (a.memoizedState !== null && a.memoizedState.cachePool !== null) {
            var s = a.memoizedState.cachePool.pool;
            s != null && s.refCount++;
          }
          break;
        case 24:
          js(a.memoizedState.cache);
      }
      if (s = a.child, s !== null) s.return = a, Ce = s;
      else
        t: for (a = t; Ce !== null; ) {
          s = Ce;
          var l = s.sibling, c = s.return;
          if (Uv(s), s === a) {
            Ce = null;
            break t;
          }
          if (l !== null) {
            l.return = c, Ce = l;
            break t;
          }
          Ce = c;
        }
    }
  }
  var RC = {
    getCacheForType: function(t) {
      var e = Re(ce), a = e.data.get(t);
      return a === void 0 && (a = t(), e.data.set(t, a)), a;
    },
    cacheSignal: function() {
      return Re(ce).controller.signal;
    }
  }, MC = typeof WeakMap == "function" ? WeakMap : Map, kt = 0, Zt = null, Ot = null, Nt = 0, Gt = 0, nn = null, Ii = !1, Tr = !1, gd = !1, yi = 0, re = 0, Xi = 0, _a = 0, Gl = 0, an = 0, Er = 0, $s = null, Ie = null, yd = !1, ql = 0, Qv = 0, Yl = 1 / 0, Il = null, Ki = null, ee = 0, Dn = null, Na = null, Zn = 0, vd = 0, bd = null, Jv = null, Ar = null, Cr = null, wr = null, Ws = 0, Xl = null;
  function rn() {
    return (kt & 2) !== 0 && Nt !== 0 ? Nt & -Nt : rt.T !== null ? Md() : tg();
  }
  function $v() {
    if (an === 0)
      if ((Nt & 536870912) === 0 || Rt) {
        var t = Ho;
        Ho <<= 1, (Ho & 3932160) === 0 && (Ho = 262144), an = t;
      } else an = 536870912;
    return t = Me.current, t !== null && (t.flags |= 32), an;
  }
  function Dr(t, e) {
    if (e != null) {
      var a = t.stateNode, s = a.ref;
      s === null && (s = a.ref = N0(
        oi(t.memoizedProps, a)
      )), Cr === null && (Cr = []), Cr.push(e.bind(null, s));
    }
  }
  function Xe(t, e, a) {
    (t === Zt && (Gt === 2 || Gt === 9) || t.cancelPendingCommit !== null) && (Rr(t, 0), Fi(
      t,
      Nt,
      an,
      !1
    )), Ss(t, a), ((kt & 2) === 0 || t !== Zt) && (t === Zt && ((kt & 2) === 0 && (_a |= a), re === 4 && Fi(
      t,
      Nt,
      an,
      !1
    )), Qn(t));
  }
  function Wv(t, e, a) {
    if ((kt & 6) !== 0) throw Error(o(327));
    var s = !a && (e & 127) === 0 && (e & t.expiredLanes) === 0 || bs(t, e), l = s ? NC(t, e) : xd(t, e, !0), c = s;
    do {
      if (l === 0) {
        Tr && !s && Fi(t, e, 0, !1);
        break;
      } else {
        if (a = t.current.alternate, c && !OC(a)) {
          l = xd(t, e, !1), c = !1;
          continue;
        }
        if (l === 2) {
          if (c = e, t.errorRecoveryDisabledLanes & c)
            var p = 0;
          else
            p = t.pendingLanes & -536870913, p = p !== 0 ? p : p & 536870912 ? 536870912 : 0;
          if (p !== 0) {
            e = p;
            t: {
              var S = t;
              l = $s;
              var R = S.current.memoizedState.isDehydrated;
              if (R && (Rr(S, p).flags |= 256), p = xd(
                S,
                p,
                !1
              ), p !== 2 && p !== 6) {
                if (gd && !R) {
                  S.errorRecoveryDisabledLanes |= c, _a |= c, l = 4;
                  break t;
                }
                c = Ie, Ie = l, c !== null && (Ie === null ? Ie = c : Ie.push.apply(
                  Ie,
                  c
                ));
              }
              l = p;
            }
            if (c = !1, l !== 2) continue;
          }
        }
        if (l === 1) {
          Rr(t, 0), Fi(t, e, 0, !0);
          break;
        }
        t: {
          switch (s = t, c = l, c) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e)
                break;
            case 6:
              Fi(
                s,
                e,
                an,
                !Ii
              );
              break t;
            case 2:
              Ie = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((e & 62914560) === e && (l = ql + 300 - Ze(), 10 < l)) {
            if (Fi(
              s,
              e,
              an,
              !Ii
            ), Go(s, 0, !0) !== 0) break t;
            Zn = e, s.timeoutHandle = Hd(
              t0.bind(
                null,
                s,
                a,
                Ie,
                Il,
                yd,
                e,
                an,
                _a,
                Er,
                Ii,
                c,
                "Throttled",
                -0,
                0
              ),
              l
            );
            break t;
          }
          t0(
            s,
            a,
            Ie,
            Il,
            yd,
            e,
            an,
            _a,
            Er,
            Ii,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Qn(t);
  }
  function t0(t, e, a, s, l, c, p, S, R, B, X, $, V, Y) {
    t.timeoutHandle = -1;
    var st = e.subtreeFlags, pt = (c & 335544064) === c;
    if ($ = null, (pt || st & 8192 || (st & 16785408) === 16785408) && ($ = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Hn
    }, en = null, Xv(
      e,
      c,
      $
    ), pt && (st = $, pt = t.containerInfo, pt = (pt.nodeType === 9 ? pt : pt.ownerDocument).__reactViewTransition, pt != null && (st.count++, st.waitingForViewTransition = !0, st = oo.bind(st), pt.finished.then(st, st))), st = (c & 62914560) === c ? ql - Ze() : (c & 4194048) === c ? Qv - Ze() : 0, st = jw(
      $,
      st
    ), st !== null)) {
      Zn = c, t.cancelPendingCommit = st(
        l0.bind(
          null,
          t,
          e,
          c,
          a,
          s,
          l,
          p,
          S,
          R,
          B,
          X,
          $,
          null,
          V,
          Y
        )
      ), Fi(t, c, p, !B);
      return;
    }
    l0(
      t,
      e,
      c,
      a,
      s,
      l,
      p,
      S,
      R,
      B,
      X,
      $
    );
  }
  function OC(t) {
    for (var e = t; ; ) {
      var a = e.tag;
      if ((a === 0 || a === 11 || a === 15) && e.flags & 16384 && (a = e.updateQueue, a !== null && (a = a.stores, a !== null)))
        for (var s = 0; s < a.length; s++) {
          var l = a[s], c = l.getSnapshot;
          l = l.value;
          try {
            if (!We(c(), l)) return !1;
          } catch {
            return !1;
          }
        }
      if (a = e.child, e.subtreeFlags & 16384 && a !== null)
        a.return = e, e = a;
      else {
        if (e === t) break;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t) return !0;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    }
    return !0;
  }
  function Fi(t, e, a, s) {
    e = Zp(t, e), e &= ~Gl, e &= ~_a, t.suspendedLanes |= e, t.pingedLanes &= ~e, s && (t.warmLanes |= e), s = t.expirationTimes;
    for (var l = e; 0 < l; ) {
      var c = 31 - Je(l), p = 1 << c;
      s[c] = -1, l &= ~p;
    }
    a !== 0 && Jp(t, a, e);
  }
  function Kl() {
    return (kt & 6) === 0 ? (to(0), !1) : !0;
  }
  function Sd() {
    if (Ot !== null) {
      if (Gt === 0)
        var t = Ot.return;
      else
        t = Ot, fi = ba = null, Rf(t), mr = null, Bs = 0, t = Ot;
      for (; t !== null; )
        Ev(t.alternate, t), t = t.return;
      Ot = null;
    }
  }
  function Rr(t, e) {
    var a = t.timeoutHandle;
    return a !== -1 && (t.timeoutHandle = -1, tw(a)), a = t.cancelPendingCommit, a !== null && (t.cancelPendingCommit = null, a()), Zn = 0, Sd(), Zt = t, Ot = a = ui(t.current, null), Nt = e, Gt = 0, nn = null, Ii = !1, Tr = bs(t, e), gd = !1, Er = an = Gl = _a = Xi = re = 0, Ie = $s = null, yd = !1, yi = Zp(t, e), el(), a;
  }
  function e0(t, e) {
    wt = null, rt.H = wl, e === hr || e === dl ? (e = ly(), Gt = 3) : e === pf ? (e = ly(), Gt = 4) : Gt = e === qf ? 8 : e !== null && typeof e == "object" && typeof e.then == "function" ? 6 : 1, nn = e, Ot === null && (re = 1, Dl(
      t,
      hn(e, t.current)
    ));
  }
  function n0() {
    var t = Me.current;
    return t === null ? !0 : (Nt & 4194048) === Nt ? je === null : (Nt & 62914560) === Nt || (Nt & 536870912) !== 0 ? t === je : !1;
  }
  function i0() {
    var t = rt.H;
    return rt.H = wl, t === null ? wl : t;
  }
  function a0() {
    var t = rt.A;
    return rt.A = RC, t;
  }
  function Fl() {
    re = 4, Ii || (Nt & 4194048) !== Nt && Me.current !== null || (Tr = !0), (Xi & 134217727) === 0 && (_a & 134217727) === 0 || Zt === null || Fi(
      Zt,
      Nt,
      an,
      !1
    );
  }
  function xd(t, e, a) {
    var s = kt;
    kt |= 2;
    var l = i0(), c = a0();
    (Zt !== t || Nt !== e) && (Il = null, Rr(t, e)), e = !1;
    var p = re;
    t: do
      try {
        if (Gt !== 0 && Ot !== null) {
          var S = Ot, R = nn;
          switch (Gt) {
            case 8:
              Sd(), p = 6;
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              Me.current === null && (e = !0);
              var B = Gt;
              if (Gt = 0, nn = null, Mr(t, S, R, B), a && Tr) {
                p = 0;
                break t;
              }
              break;
            default:
              B = Gt, Gt = 0, nn = null, Mr(t, S, R, B);
          }
        }
        _C(), p = re;
        break;
      } catch (X) {
        e0(t, X);
      }
    while (!0);
    return e && t.shellSuspendCounter++, fi = ba = null, kt = s, rt.H = l, rt.A = c, Ot === null && (Zt = null, Nt = 0, el()), p;
  }
  function _C() {
    for (; Ot !== null; ) r0(Ot);
  }
  function NC(t, e) {
    var a = kt;
    kt |= 2;
    var s = i0(), l = a0();
    Zt !== t || Nt !== e ? (Il = null, Yl = Ze() + 500, Rr(t, e)) : Tr = bs(
      t,
      e
    );
    t: do
      try {
        if (Gt !== 0 && Ot !== null) {
          e = Ot;
          var c = nn;
          e: switch (Gt) {
            case 1:
              Gt = 0, nn = null, Mr(t, e, c, 1);
              break;
            case 2:
            case 9:
              if (sy(c)) {
                Gt = 0, nn = null, s0(e);
                break;
              }
              e = function() {
                Gt !== 2 && Gt !== 9 || Zt !== t || (Gt = 7), Qn(t);
              }, c.then(e, e);
              break t;
            case 3:
              Gt = 7;
              break t;
            case 4:
              Gt = 5;
              break t;
            case 7:
              sy(c) ? (Gt = 0, nn = null, s0(e)) : (Gt = 0, nn = null, Mr(t, e, c, 7));
              break;
            case 5:
              var p = null;
              switch (Ot.tag) {
                case 26:
                  p = Ot.memoizedState;
                case 5:
                case 27:
                  var S = Ot;
                  if (p ? J0(p) : S.stateNode.complete) {
                    Gt = 0, nn = null;
                    var R = S.sibling;
                    if (R !== null) Ot = R;
                    else {
                      var B = S.return;
                      B !== null ? (Ot = B, Zl(B)) : Ot = null;
                    }
                    break e;
                  }
              }
              Gt = 0, nn = null, Mr(t, e, c, 5);
              break;
            case 6:
              Gt = 0, nn = null, Mr(t, e, c, 6);
              break;
            case 8:
              Sd(), re = 6;
              break t;
            default:
              throw Error(o(462));
          }
        }
        zC();
        break;
      } catch (X) {
        e0(t, X);
      }
    while (!0);
    return fi = ba = null, rt.H = s, rt.A = l, kt = a, Ot !== null ? 0 : (Zt = null, Nt = 0, el(), re);
  }
  function zC() {
    for (; Ot !== null && !Q2(); )
      r0(Ot);
  }
  function r0(t) {
    var e = xv(t.alternate, t, yi);
    t.memoizedProps = t.pendingProps, e === null ? Zl(t) : Ot = e;
  }
  function s0(t) {
    var e = t, a = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = mv(
          a,
          e,
          e.pendingProps,
          e.type,
          void 0,
          Nt
        );
        break;
      case 11:
        e = mv(
          a,
          e,
          e.pendingProps,
          e.type.render,
          e.ref,
          Nt
        );
        break;
      case 5:
        Rf(e);
        var s = e;
        s === Ee && (Rt ? (ol(s), s.tag === 5 && s.stateNode != null && (Qt = s.stateNode)) : (ol(s), Rt = !0));
      default:
        Ev(a, e), e = Ot = Zg(e, yi), e = xv(a, e, yi);
    }
    t.memoizedProps = t.pendingProps, e === null ? Zl(t) : Ot = e;
  }
  function Mr(t, e, a, s) {
    fi = ba = null, Rf(e), mr = null, Bs = 0;
    var l = e.return;
    try {
      if (SC(
        t,
        l,
        e,
        a,
        Nt
      )) {
        re = 1, Dl(
          t,
          hn(a, t.current)
        ), Ot = null;
        return;
      }
    } catch (c) {
      if (l !== null) throw Ot = l, c;
      re = 1, Dl(
        t,
        hn(a, t.current)
      ), Ot = null;
      return;
    }
    e.flags & 32768 ? (Rt || s === 1 ? t = !0 : Tr || (Nt & 536870912) !== 0 ? t = !1 : (Ii = t = !0, (s === 2 || s === 9 || s === 3 || s === 6) && (s = Me.current, s !== null && s.tag === 13 && (s.flags |= 16384))), o0(e, t)) : Zl(e);
  }
  function Zl(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        o0(
          e,
          Ii
        );
        return;
      }
      t = e.return;
      var a = AC(
        e.alternate,
        e,
        yi
      );
      if (a !== null) {
        Ot = a;
        return;
      }
      if (e = e.sibling, e !== null) {
        Ot = e;
        return;
      }
      Ot = e = t;
    } while (e !== null);
    re === 0 && (re = 5);
  }
  function o0(t, e) {
    do {
      var a = CC(t.alternate, t);
      if (a !== null) {
        a.flags &= 32767, Ot = a;
        return;
      }
      if (a = t.return, a !== null && (a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null), !e && (t = t.sibling, t !== null)) {
        Ot = t;
        return;
      }
      Ot = t = a;
    } while (t !== null);
    re = 6, Ot = null;
  }
  function l0(t, e, a, s, l, c, p, S, R, B, X, $) {
    t.cancelPendingCommit = null;
    do
      Ql();
    while (ee !== 0);
    if ((kt & 6) !== 0) throw Error(o(327));
    if (e !== null) {
      if (e === t.current) throw Error(o(177));
      t === Zt && (Ot = Zt = null, Nt = 0), Na = e, Dn = t, Zn = a, bd = l, Jv = s, jC(
        t,
        e,
        a,
        p,
        S,
        R,
        $
      );
    }
  }
  function jC(t, e, a, s, l, c, p) {
    var S = e.lanes | e.childLanes;
    if (vd = S, S |= ef, sA(
      t,
      a,
      S,
      s,
      l,
      c
    ), Cr = null, (a & 335544064) === a ? (wr = lC(t), s = 10262) : (wr = null, s = 10256), (e.subtreeFlags & s) !== 0 || (e.flags & s) !== 0 ? (t.callbackNode = null, t.callbackPriority = 0, HC(Uo, function() {
      return Cd(), null;
    })) : (t.callbackNode = null, t.callbackPriority = 0), Vl = !1, s = (e.flags & 13878) !== 0, (e.subtreeFlags & 13878) !== 0 || s) {
      s = rt.T, rt.T = null, l = gt.p, gt.p = 2, c = kt, kt |= 4;
      try {
        wC(t, e, a);
      } finally {
        kt = c, gt.p = l, rt.T = s;
      }
    }
    ee = 1, Vl ? Ar = sw(
      p,
      t.containerInfo,
      wr,
      Td,
      Ed,
      LC,
      Ad,
      Cd,
      VC
    ) : (Td(), Ed(), Ad());
  }
  function VC(t) {
    if (ee !== 0) {
      var e = Dn.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function LC() {
    ee === 3 && (ee = 0, Yv(Na, Dn), ee = 4);
  }
  function Td() {
    if (ee === 1) {
      ee = 0;
      var t = Dn, e = Na, a = Zn, s = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || s) {
        s = rt.T, rt.T = null;
        var l = gt.p;
        gt.p = 2;
        var c = kt;
        kt |= 4;
        try {
          Zs = Ul = !1, Gv(e, t, a), a = Bd;
          var p = kg(t.containerInfo), S = a.focusedElem, R = a.selectionRange;
          if (p !== S && S && S.ownerDocument && Ug(
            S.ownerDocument.documentElement,
            S
          )) {
            if (R !== null && Qc(S)) {
              var B = R.start, X = R.end;
              if (X === void 0 && (X = B), "selectionStart" in S)
                S.selectionStart = B, S.selectionEnd = Math.min(
                  X,
                  S.value.length
                );
              else {
                var $ = S.ownerDocument || document, V = $ && $.defaultView || window;
                if (V.getSelection) {
                  var Y = V.getSelection(), st = S.textContent.length, pt = Math.min(R.start, st), Dt = R.end === void 0 ? pt : Math.min(R.end, st);
                  !Y.extend && pt > Dt && (p = Dt, Dt = pt, pt = p);
                  var L = Bg(
                    S,
                    pt
                  ), _ = Bg(
                    S,
                    Dt
                  );
                  if (L && _ && (Y.rangeCount !== 1 || Y.anchorNode !== L.node || Y.anchorOffset !== L.offset || Y.focusNode !== _.node || Y.focusOffset !== _.offset)) {
                    var P = $.createRange();
                    P.setStart(L.node, L.offset), Y.removeAllRanges(), pt > Dt ? (Y.addRange(P), Y.extend(_.node, _.offset)) : (P.setEnd(_.node, _.offset), Y.addRange(P));
                  }
                }
              }
            }
            for ($ = [], Y = S; Y = Y.parentNode; )
              Y.nodeType === 1 && $.push({
                element: Y,
                left: Y.scrollLeft,
                top: Y.scrollTop
              });
            for (typeof S.focus == "function" && S.focus(), S = 0; S < $.length; S++) {
              var J = $[S];
              J.element.scrollLeft = J.left, J.element.scrollTop = J.top;
            }
          }
          Br = !!Ld, Bd = Ld = null;
        } finally {
          kt = c, gt.p = l, rt.T = s;
        }
      }
      t.current = e, ee = 2;
    }
  }
  function Ed() {
    if (ee === 2) {
      ee = 0;
      var t = Dn, e = Na, a = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || a) {
        a = rt.T, rt.T = null;
        var s = gt.p;
        gt.p = 2;
        var l = kt;
        kt |= 4;
        try {
          Lv(t, e.alternate, e);
        } finally {
          kt = l, gt.p = s, rt.T = a;
        }
      }
      ee = 3;
    }
  }
  function Ad() {
    if (ee === 4 || ee === 3) {
      ee = 0;
      var t = Ar;
      Ar = null, J2();
      var e = Dn, a = Na, s = Zn, l = Jv, c = (s & 335544064) === s ? 10262 : 10256;
      if ((a.subtreeFlags & c) !== 0 || (a.flags & c) !== 0 ? ee = 5 : (ee = 0, Na = Dn = null, u0(e, e.pendingLanes)), c = e.pendingLanes, c === 0 && (Ki = null), Nc(s), a = a.stateNode, Qe && typeof Qe.onCommitFiberRoot == "function")
        try {
          Qe.onCommitFiberRoot(
            vs,
            a,
            void 0,
            (a.current.flags & 128) === 128
          );
        } catch {
        }
      if (l !== null) {
        a = rt.T, c = gt.p, gt.p = 2, rt.T = null;
        try {
          for (var p = e.onRecoverableError, S = 0; S < l.length; S++) {
            var R = l[S];
            p(R.value, {
              componentStack: R.stack
            });
          }
        } finally {
          rt.T = a, gt.p = c;
        }
      }
      if (l = Cr, p = wr, wr = null, l !== null && (Cr = null, p === null && (p = []), t !== null))
        for (R = 0; R < l.length; R++)
          a = (0, l[R])(
            p
          ), a !== void 0 && t.finished.finally(a);
      (Zn & 3) !== 0 && Ql(), Qn(e), c = e.pendingLanes, (s & 261930) !== 0 && (c & 42) !== 0 ? e === Xl ? Ws++ : (Ws = 0, Xl = e) : (Ws = 0, Xl = null), to(0);
    }
  }
  function u0(t, e) {
    (t.pooledCacheLanes &= e) === 0 && (e = t.pooledCache, e != null && (t.pooledCache = null, js(e)));
  }
  function Ql() {
    return Ar !== null && (Ar.skipTransition(), Ar = null), Td(), Ed(), Ad(), Cd();
  }
  function Cd() {
    if (ee !== 5) return !1;
    var t = Dn, e = vd;
    vd = 0;
    var a = Nc(Zn), s = rt.T, l = gt.p;
    try {
      gt.p = 32 > a ? 32 : a, rt.T = null, a = bd, bd = null;
      var c = Dn, p = Zn;
      if (ee = 0, Na = Dn = null, Zn = 0, (kt & 6) !== 0) throw Error(o(331));
      var S = kt;
      if (kt |= 4, Fv(c.current), Iv(
        c,
        c.current,
        p,
        a
      ), kt = S, to(0, !1), Qe && typeof Qe.onPostCommitFiberRoot == "function")
        try {
          Qe.onPostCommitFiberRoot(vs, c);
        } catch {
        }
      return !0;
    } finally {
      gt.p = l, rt.T = s, u0(t, e);
    }
  }
  function c0(t, e, a) {
    e = hn(a, e), e = Gf(t.stateNode, e, 2), t = ki(t, e, 2), t !== null && (Ss(t, 2), Qn(t));
  }
  function qt(t, e, a) {
    if (t.tag === 3)
      c0(t, t, a);
    else
      for (; e !== null; ) {
        if (e.tag === 3) {
          c0(
            e,
            t,
            a
          );
          break;
        } else if (e.tag === 1) {
          var s = e.stateNode;
          if (typeof e.type.getDerivedStateFromError == "function" || typeof s.componentDidCatch == "function" && (Ki === null || !Ki.has(s))) {
            t = hn(a, t), a = sv(2), s = ki(e, a, 2), s !== null && (ov(
              a,
              s,
              e,
              t
            ), Ss(s, 2), Qn(s));
            break;
          }
        }
        e = e.return;
      }
  }
  function wd(t, e, a) {
    var s = t.pingCache;
    if (s === null) {
      s = t.pingCache = new MC();
      var l = /* @__PURE__ */ new Set();
      s.set(e, l);
    } else
      l = s.get(e), l === void 0 && (l = /* @__PURE__ */ new Set(), s.set(e, l));
    l.has(a) || (gd = !0, l.add(a), t = BC.bind(null, t, e, a), e.then(t, t));
  }
  function BC(t, e, a) {
    var s = t.pingCache;
    s !== null && s.delete(e), t.pingedLanes |= t.suspendedLanes & a, t.warmLanes &= ~a, Zt === t && (Nt & a) === a && ((re === 4 || re === 3 && (Nt & 62914560) === Nt && 300 > Ze() - ql) && (kt & 2) === 0 ? Rr(t, 0) : Gl |= a, Er === Nt && (Er = 0)), Qn(t);
  }
  function f0(t, e) {
    e === 0 && (e = Qp()), t = ga(t, e), t !== null && (Ss(t, e), Qn(t));
  }
  function UC(t) {
    var e = t.memoizedState, a = 0;
    e !== null && (a = e.retryLane), f0(t, a);
  }
  function kC(t, e) {
    var a = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var s = t.stateNode, l = t.memoizedState;
        l !== null && (a = l.retryLane);
        break;
      case 19:
        s = t.stateNode;
        break;
      case 22:
        s = t.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    s !== null && s.delete(e), f0(t, a);
  }
  function HC(t, e) {
    return Rc(t, e);
  }
  var Or = null, _r = null, Dd = !1, Jl = !1, Rd = !1, Zi = 0;
  function Qn(t) {
    t !== _r && t.next === null && (_r === null ? Or = _r = t : _r = _r.next = t), Jl = !0, Dd || (Dd = !0, GC());
  }
  function to(t, e) {
    if (!Rd && Jl) {
      Rd = !0;
      do
        for (var a = !1, s = Or; s !== null; ) {
          if (t !== 0) {
            var l = s.pendingLanes;
            if (l === 0) var c = 0;
            else {
              var p = s.suspendedLanes, S = s.pingedLanes;
              c = (1 << 31 - Je(42 | t) + 1) - 1, c &= l & ~(p & ~S), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (a = !0, p0(s, c));
          } else
            c = Nt, c = Go(
              s,
              s === Zt ? c : 0,
              s.cancelPendingCommit !== null || s.timeoutHandle !== -1
            ), (c & 3) === 0 || bs(s, c) || (a = !0, p0(s, c));
          s = s.next;
        }
      while (a);
      Rd = !1;
    }
  }
  function PC() {
    d0();
  }
  function d0() {
    Jl = Dd = !1;
    var t = 0;
    Zi !== 0 && WC() && (t = Zi);
    for (var e = Ze(), a = null, s = Or; s !== null; ) {
      var l = s.next, c = h0(s, e);
      c === 0 ? (s.next = null, a === null ? Or = l : a.next = l, l === null && (_r = a)) : (a = s, (t !== 0 || (c & 3) !== 0) && (Jl = !0)), s = l;
    }
    ee !== 0 && ee !== 5 || to(t), Zi !== 0 && (Zi = 0);
  }
  function h0(t, e) {
    for (var a = t.suspendedLanes, s = t.pingedLanes, l = t.expirationTimes, c = t.pendingLanes & -62914561; 0 < c; ) {
      var p = 31 - Je(c), S = 1 << p, R = l[p];
      R === -1 ? ((S & a) === 0 || (S & s) !== 0) && (l[p] = rA(S, e)) : R <= e && (t.expiredLanes |= S), c &= ~S;
    }
    if (e = Zt, a = Nt, a = Go(
      t,
      t === e ? a : 0,
      t.cancelPendingCommit !== null || t.timeoutHandle !== -1
    ), s = t.callbackNode, a === 0 || t === e && (Gt === 2 || Gt === 9) || t.cancelPendingCommit !== null)
      return s !== null && s !== null && Mc(s), t.callbackNode = null, t.callbackPriority = 0;
    if ((a & 3) === 0 || bs(t, a)) {
      if (e = a & -a, e === t.callbackPriority) return e;
      switch (s !== null && Mc(s), Nc(a)) {
        case 2:
        case 8:
          a = Kp;
          break;
        case 32:
          a = Uo;
          break;
        case 268435456:
          a = Fp;
          break;
        default:
          a = Uo;
      }
      return s = m0.bind(null, t), a = Rc(a, s), t.callbackPriority = e, t.callbackNode = a, e;
    }
    return s !== null && s !== null && Mc(s), t.callbackPriority = 2, t.callbackNode = null, 2;
  }
  function m0(t, e) {
    if (ee !== 0 && ee !== 5)
      return t.callbackNode = null, t.callbackPriority = 0, null;
    var a = t.callbackNode;
    if (Ql() && t.callbackNode !== a)
      return null;
    var s = Nt;
    return s = Go(
      t,
      t === Zt ? s : 0,
      t.cancelPendingCommit !== null || t.timeoutHandle !== -1
    ), s === 0 ? null : (Wv(t, s, e), h0(t, Ze()), t.callbackNode != null && t.callbackNode === a ? m0.bind(null, t) : null);
  }
  function p0(t, e) {
    if (Ql()) return null;
    Wv(t, e, !0);
  }
  function GC() {
    ew(function() {
      (kt & 6) !== 0 ? Rc(
        Xp,
        PC
      ) : d0();
    });
  }
  function Md() {
    if (Zi === 0) {
      var t = Ta;
      t === 0 && (t = ko, ko <<= 1, (ko & 261888) === 0 && (ko = 256)), Zi = t;
    }
    return Zi;
  }
  function g0(t) {
    return t == null || typeof t == "symbol" || typeof t == "boolean" ? null : typeof t == "function" ? t : Ko(t);
  }
  function qC(t, e, a, s, l) {
    if (e === "submit" && a && a.stateNode === l) {
      var c = g0(
        (l[Pe] || null).action
      ), p = s.submitter;
      p && (e = (e = p[Pe] || null) ? g0(e.formAction) : p.getAttribute("formAction"), e !== null && (c = e, p = null));
      var S = new Jo(
        "action",
        "action",
        null,
        s,
        l
      );
      t.push({
        event: S,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (s.defaultPrevented) {
                if (Zi !== 0) {
                  var R = new FormData(l, p);
                  Bf(
                    a,
                    {
                      pending: !0,
                      data: R,
                      method: l.method,
                      action: c
                    },
                    null,
                    R
                  );
                }
              } else
                typeof c == "function" && (S.preventDefault(), R = new FormData(l, p), Bf(
                  a,
                  {
                    pending: !0,
                    data: R,
                    method: l.method,
                    action: c
                  },
                  c,
                  R
                ));
            },
            currentTarget: l
          }
        ]
      });
    }
  }
  for (var Od = 0; Od < tf.length; Od++) {
    var _d = tf[Od], YC = _d.toLowerCase(), IC = _d[0].toUpperCase() + _d.slice(1);
    En(
      YC,
      "on" + IC
    );
  }
  En(Gg, "onAnimationEnd"), En(qg, "onAnimationIteration"), En(Yg, "onAnimationStart"), En("dblclick", "onDoubleClick"), En("focusin", "onFocus"), En("focusout", "onBlur"), En(tC, "onTransitionRun"), En(eC, "onTransitionStart"), En(nC, "onTransitionCancel"), En(Ig, "onTransitionEnd"), Wa("onMouseEnter", ["mouseout", "mouseover"]), Wa("onMouseLeave", ["mouseout", "mouseover"]), Wa("onPointerEnter", ["pointerout", "pointerover"]), Wa("onPointerLeave", ["pointerout", "pointerover"]), ha(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), ha(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), ha("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), ha(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), ha(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), ha(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var eo = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), XC = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(eo)
  );
  function y0(t, e) {
    e = (e & 4) !== 0;
    for (var a = 0; a < t.length; a++) {
      var s = t[a], l = s.event;
      s = s.listeners;
      t: {
        var c = void 0;
        if (e)
          for (var p = s.length - 1; 0 <= p; p--) {
            var S = s[p], R = S.instance, B = S.currentTarget;
            if (S = S.listener, R !== c && l.isPropagationStopped())
              break t;
            c = S, l.currentTarget = B;
            try {
              c(l);
            } catch (X) {
              tl(X);
            }
            l.currentTarget = null, c = R;
          }
        else
          for (p = 0; p < s.length; p++) {
            if (S = s[p], R = S.instance, B = S.currentTarget, S = S.listener, R !== c && l.isPropagationStopped())
              break t;
            c = S, l.currentTarget = B;
            try {
              c(l);
            } catch (X) {
              tl(X);
            }
            l.currentTarget = null, c = R;
          }
      }
    }
  }
  function _t(t, e) {
    var a = e[ng];
    a === void 0 && (a = e[ng] = /* @__PURE__ */ new Set());
    var s = t + "__bubble";
    a.has(s) || (v0(e, t, 2, !1), a.add(s));
  }
  function Nd(t, e, a) {
    var s = 0;
    e && (s |= 4), v0(
      a,
      t,
      s,
      e
    );
  }
  var $l = "_reactListening" + Math.random().toString(36).slice(2);
  function zd(t) {
    if (!t[$l]) {
      t[$l] = !0, rg.forEach(function(a) {
        a !== "selectionchange" && (XC.has(a) || Nd(a, !1, t), Nd(a, !0, t));
      });
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[$l] || (e[$l] = !0, Nd("selectionchange", !1, e));
    }
  }
  function v0(t, e, a, s) {
    switch (ob(e)) {
      case 2:
        var l = Uw;
        break;
      case 8:
        l = kw;
        break;
      default:
        l = Wd;
    }
    a = l.bind(
      null,
      e,
      a,
      t
    ), l = void 0, !Hc || e !== "touchstart" && e !== "touchmove" && e !== "wheel" || (l = !0), s ? l !== void 0 ? t.addEventListener(e, a, {
      capture: !0,
      passive: l
    }) : t.addEventListener(e, a, !0) : l !== void 0 ? t.addEventListener(e, a, {
      passive: l
    }) : t.addEventListener(e, a, !1);
  }
  function jd(t, e, a, s, l) {
    var c = s;
    if ((e & 1) === 0 && (e & 2) === 0 && s !== null)
      t: for (; ; ) {
        if (s === null) return;
        var p = s.tag;
        if (p === 3 || p === 4) {
          var S = s.stateNode.containerInfo;
          if (S === l) break;
          if (p === 4)
            for (p = s.return; p !== null; ) {
              var R = p.tag;
              if ((R === 3 || R === 4) && p.stateNode.containerInfo === l)
                return;
              p = p.return;
            }
          for (; S !== null; ) {
            if (p = da(S), p === null) return;
            if (R = p.tag, R === 5 || R === 6 || R === 26 || R === 27) {
              s = c = p;
              continue t;
            }
            S = S.parentNode;
          }
        }
        s = s.return;
      }
    vg(function() {
      var B = c, X = Uc(a), $ = [];
      t: {
        var V = Xg.get(t);
        if (V !== void 0) {
          var Y = Jo, st = t;
          switch (t) {
            case "keypress":
              if (Zo(a) === 0) break t;
            case "keydown":
            case "keyup":
              Y = OA;
              break;
            case "focusin":
              st = "focus", Y = Yc;
              break;
            case "focusout":
              st = "blur", Y = Yc;
              break;
            case "beforeblur":
            case "afterblur":
              Y = Yc;
              break;
            case "click":
              if (a.button === 2) break t;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              Y = xg;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              Y = vA;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              Y = VA;
              break;
            case Gg:
            case qg:
            case Yg:
              Y = xA;
              break;
            case Ig:
              Y = BA;
              break;
            case "scroll":
            case "scrollend":
              Y = gA;
              break;
            case "wheel":
              Y = kA;
              break;
            case "copy":
            case "cut":
            case "paste":
              Y = EA;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              Y = Eg;
              break;
            case "submit":
              Y = zA;
              break;
            case "toggle":
            case "beforetoggle":
              Y = PA;
          }
          var pt = (e & 4) !== 0, Dt = !pt && (t === "scroll" || t === "scrollend"), L = pt ? V !== null ? V + "Capture" : null : V;
          pt = [];
          for (var _ = B, P; _ !== null; ) {
            var J = _;
            if (P = J.stateNode, J = J.tag, J !== 5 && J !== 26 && J !== 27 || P === null || L === null || (J = Es(_, L), J != null && pt.push(
              no(_, J, P)
            )), Dt) break;
            _ = _.return;
          }
          0 < pt.length && (V = new Y(
            V,
            st,
            null,
            a,
            X
          ), $.push({ event: V, listeners: pt }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (Y = t === "mouseover" || t === "pointerover", V = t === "mouseout" || t === "pointerout", Y && a !== Bc && (st = a.relatedTarget || a.fromElement) && (da(st) || st[Qa]))
            break t;
          (V || Y) && (st = X.window === X ? X : (Y = X.ownerDocument) ? Y.defaultView || Y.parentWindow : window, V ? (Y = a.relatedTarget || a.toElement, V = B, Y = Y ? da(Y) : null, Y !== null && (Dt = f(Y), pt = Y.tag, Y !== Dt || pt !== 5 && pt !== 27 && pt !== 6) && (Y = null)) : (V = null, Y = B), V !== Y && (pt = xg, J = "onMouseLeave", L = "onMouseEnter", _ = "mouse", (t === "pointerout" || t === "pointerover") && (pt = Eg, J = "onPointerLeave", L = "onPointerEnter", _ = "pointer"), Dt = V == null ? st : Ts(V), P = Y == null ? st : Ts(Y), st = new pt(
            J,
            _ + "leave",
            V,
            a,
            X
          ), st.target = Dt, st.relatedTarget = P, J = null, da(X) === B && (pt = new pt(
            L,
            _ + "enter",
            Y,
            a,
            X
          ), pt.target = P, pt.relatedTarget = Dt, J = pt), Dt = J, pt = V && Y ? K(
            V,
            Y,
            KC
          ) : null, V !== null && b0(
            $,
            st,
            V,
            pt,
            !1
          ), Y !== null && Dt !== null && b0(
            $,
            Dt,
            Y,
            pt,
            !0
          )));
        }
        t: {
          if (V = B ? Ts(B) : window, Y = V.nodeName && V.nodeName.toLowerCase(), Y === "select" || Y === "input" && V.type === "file")
            var ft = _g;
          else if (Mg(V))
            if (Ng)
              ft = JA;
            else {
              ft = ZA;
              var zt = FA;
            }
          else
            Y = V.nodeName, !Y || Y.toLowerCase() !== "input" || V.type !== "checkbox" && V.type !== "radio" ? B && Lc(B.elementType) && (ft = _g) : ft = QA;
          if (ft && (ft = ft(t, B))) {
            Og(
              $,
              ft,
              a,
              X
            );
            break t;
          }
          zt && zt(t, V, B);
        }
        switch (zt = B ? Ts(B) : window, t) {
          case "focusin":
            (Mg(zt) || zt.contentEditable === "true") && (rr = zt, Jc = B, _s = null);
            break;
          case "focusout":
            _s = Jc = rr = null;
            break;
          case "mousedown":
            $c = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            $c = !1, Hg($, a, X);
            break;
          case "selectionchange":
            if (WA) break;
          case "keydown":
          case "keyup":
            Hg($, a, X);
        }
        var bt;
        if (Xc)
          t: {
            switch (t) {
              case "compositionstart":
                var Et = "onCompositionStart";
                break t;
              case "compositionend":
                Et = "onCompositionEnd";
                break t;
              case "compositionupdate":
                Et = "onCompositionUpdate";
                break t;
            }
            Et = void 0;
          }
        else
          ar ? Dg(t, a) && (Et = "onCompositionEnd") : t === "keydown" && a.keyCode === 229 && (Et = "onCompositionStart");
        Et && (Ag && a.locale !== "ko" && (ar || Et !== "onCompositionStart" ? Et === "onCompositionEnd" && ar && (bt = bg()) : (Oi = X, Pc = "value" in Oi ? Oi.value : Oi.textContent, ar = !0)), zt = Wl(B, Et), 0 < zt.length && (Et = new Tg(
          Et,
          t,
          null,
          a,
          X
        ), $.push({ event: Et, listeners: zt }), bt ? Et.data = bt : (bt = Rg(a), bt !== null && (Et.data = bt)))), (bt = qA ? YA(t, a) : IA(t, a)) && (Et = Wl(B, "onBeforeInput"), 0 < Et.length && (zt = new Tg(
          "onBeforeInput",
          "beforeinput",
          null,
          a,
          X
        ), $.push({
          event: zt,
          listeners: Et
        }), zt.data = bt)), qC(
          $,
          t,
          B,
          a,
          X
        );
      }
      y0($, e);
    });
  }
  function no(t, e, a) {
    return {
      instance: t,
      listener: e,
      currentTarget: a
    };
  }
  function Wl(t, e) {
    for (var a = e + "Capture", s = []; t !== null; ) {
      var l = t, c = l.stateNode;
      if (l = l.tag, l !== 5 && l !== 26 && l !== 27 || c === null || (l = Es(t, a), l != null && s.unshift(
        no(t, l, c)
      ), l = Es(t, e), l != null && s.push(
        no(t, l, c)
      )), t.tag === 3) return s;
      t = t.return;
    }
    return [];
  }
  function KC(t) {
    if (t === null) return null;
    do
      t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function b0(t, e, a, s, l) {
    for (var c = e._reactName, p = []; a !== null && a !== s; ) {
      var S = a, R = S.alternate, B = S.stateNode;
      if (S = S.tag, R !== null && R === s) break;
      S !== 5 && S !== 26 && S !== 27 || B === null || (R = B, l ? (B = Es(a, c), B != null && p.unshift(
        no(a, B, R)
      )) : l || (B = Es(a, c), B != null && p.push(
        no(a, B, R)
      ))), a = a.return;
    }
    p.length !== 0 && t.push({ event: e, listeners: p });
  }
  var FC = /\r\n?/g, ZC = /\u0000|\uFFFD/g;
  function S0(t) {
    return (typeof t == "string" ? t : "" + t).replace(FC, `
`).replace(ZC, "");
  }
  function x0(t, e) {
    return e = S0(e), S0(t) === e;
  }
  function Yt(t, e, a, s, l, c) {
    switch (a) {
      case "children":
        if (typeof s == "string")
          e === "body" || e === "textarea" && s === "" || er(t, s);
        else if (typeof s == "number" || typeof s == "bigint")
          e !== "body" && er(t, "" + s);
        else return;
        break;
      case "className":
        Xo(t, "class", s);
        break;
      case "tabIndex":
        Xo(t, "tabindex", s);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Xo(t, a, s);
        break;
      case "style":
        gg(t, s, c);
        return;
      case "data":
        if (e !== "object") {
          Xo(t, "data", s);
          break;
        }
      case "src":
      case "href":
        if (s === "" && (e !== "a" || a !== "href")) {
          t.removeAttribute(a);
          break;
        }
        if (s == null || typeof s == "function" || typeof s == "symbol" || typeof s == "boolean") {
          t.removeAttribute(a);
          break;
        }
        s = Ko(s), t.setAttribute(a, s);
        break;
      case "action":
      case "formAction":
        if (typeof s == "function") {
          t.setAttribute(
            a,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (a === "formAction" ? (e !== "input" && Yt(t, e, "name", l.name, l, null), Yt(
            t,
            e,
            "formEncType",
            l.formEncType,
            l,
            null
          ), Yt(
            t,
            e,
            "formMethod",
            l.formMethod,
            l,
            null
          ), Yt(
            t,
            e,
            "formTarget",
            l.formTarget,
            l,
            null
          )) : (Yt(t, e, "encType", l.encType, l, null), Yt(t, e, "method", l.method, l, null), Yt(t, e, "target", l.target, l, null)));
        if (s == null || typeof s == "symbol" || typeof s == "boolean") {
          t.removeAttribute(a);
          break;
        }
        s = Ko(s), t.setAttribute(a, s);
        break;
      case "onClick":
        s != null && (t.onclick = Hn);
        return;
      case "onScroll":
        s != null && _t("scroll", t);
        return;
      case "onScrollEnd":
        s != null && _t("scrollend", t);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(o(61));
          if (a = s.__html, a != null) {
            if (l.children != null) throw Error(o(60));
            c?.__html !== a && (t.innerHTML = a);
          }
        }
        break;
      case "multiple":
        t.multiple = s && typeof s != "function" && typeof s != "symbol";
        break;
      case "muted":
        t.muted = s && typeof s != "function" && typeof s != "symbol";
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
        if (s == null || typeof s == "function" || typeof s == "boolean" || typeof s == "symbol") {
          t.removeAttribute("xlink:href");
          break;
        }
        a = Ko(s), t.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          a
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
        s != null && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(a, s) : t.removeAttribute(a);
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
        s && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(a, "") : t.removeAttribute(a);
        break;
      case "capture":
      case "download":
        s === !0 ? t.setAttribute(a, "") : s !== !1 && s != null && typeof s != "function" && typeof s != "symbol" ? t.setAttribute(a, s) : t.removeAttribute(a);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        s != null && typeof s != "function" && typeof s != "symbol" && !isNaN(s) && 1 <= s ? t.setAttribute(a, s) : t.removeAttribute(a);
        break;
      case "rowSpan":
      case "start":
        s == null || typeof s == "function" || typeof s == "symbol" || isNaN(s) ? t.removeAttribute(a) : t.setAttribute(a, s);
        break;
      case "popover":
        _t("beforetoggle", t), _t("toggle", t), Io(t, "popover", s);
        break;
      case "xlinkActuate":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          s
        );
        break;
      case "xlinkArcrole":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          s
        );
        break;
      case "xlinkRole":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          s
        );
        break;
      case "xlinkShow":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          s
        );
        break;
      case "xlinkTitle":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          s
        );
        break;
      case "xlinkType":
        ri(
          t,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          s
        );
        break;
      case "xmlBase":
        ri(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          s
        );
        break;
      case "xmlLang":
        ri(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          s
        );
        break;
      case "xmlSpace":
        ri(
          t,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          s
        );
        break;
      case "is":
        Io(t, "is", s);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < a.length) || a[0] !== "o" && a[0] !== "O" || a[1] !== "n" && a[1] !== "N")
          a = mA.get(a) || a, Io(t, a, s);
        else return;
    }
    Bt = !0;
  }
  function Vd(t, e, a, s, l, c) {
    switch (a) {
      case "style":
        gg(t, s, c);
        return;
      case "dangerouslySetInnerHTML":
        if (s != null) {
          if (typeof s != "object" || !("__html" in s))
            throw Error(o(61));
          if (a = s.__html, a != null) {
            if (l.children != null) throw Error(o(60));
            c?.__html !== a && (t.innerHTML = a);
          }
        }
        break;
      case "children":
        if (typeof s == "string") er(t, s);
        else if (typeof s == "number" || typeof s == "bigint")
          er(t, "" + s);
        else return;
        break;
      case "onScroll":
        s != null && _t("scroll", t);
        return;
      case "onScrollEnd":
        s != null && _t("scrollend", t);
        return;
      case "onClick":
        s != null && (t.onclick = Hn);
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
        if (!sg.hasOwnProperty(a))
          t: {
            if (a[0] === "o" && a[1] === "n" && (l = a.endsWith("Capture"), c = a.slice(2, l ? a.length - 7 : void 0), e = t[Pe] || null, e = e != null ? e[a] : null, typeof e == "function" && t.removeEventListener(c, e, l), typeof s == "function")) {
              typeof e != "function" && e !== null && (a in t ? t[a] = null : t.hasAttribute(a) && t.removeAttribute(a)), t.addEventListener(c, s, l);
              break t;
            }
            Bt = !0, a in t ? t[a] = s : s === !0 ? t.setAttribute(a, "") : Io(t, a, s);
          }
        return;
    }
    Bt = !0;
  }
  function Ne(t, e, a) {
    switch (e) {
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
        _t("error", t), _t("load", t);
        var s = !1, l = !1, c;
        for (c in a)
          if (a.hasOwnProperty(c)) {
            var p = a[c];
            if (p != null)
              switch (c) {
                case "src":
                  s = !0;
                  break;
                case "srcSet":
                  l = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, e));
                default:
                  Yt(t, e, c, p, a, null);
              }
          }
        l && Yt(t, e, "srcSet", a.srcSet, a, null), s && Yt(t, e, "src", a.src, a, null);
        return;
      case "input":
        _t("invalid", t);
        var S = c = p = l = null, R = null, B = null;
        for (s in a)
          if (a.hasOwnProperty(s)) {
            var X = a[s];
            if (X != null)
              switch (s) {
                case "name":
                  l = X;
                  break;
                case "type":
                  p = X;
                  break;
                case "checked":
                  R = X;
                  break;
                case "defaultChecked":
                  B = X;
                  break;
                case "value":
                  c = X;
                  break;
                case "defaultValue":
                  S = X;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (X != null)
                    throw Error(o(137, e));
                  break;
                default:
                  Yt(t, e, s, X, a, null);
              }
          }
        dg(
          t,
          c,
          S,
          R,
          B,
          p,
          l,
          !1
        );
        return;
      case "select":
        _t("invalid", t), s = p = c = null;
        for (l in a)
          if (a.hasOwnProperty(l) && (S = a[l], S != null))
            switch (l) {
              case "value":
                c = S;
                break;
              case "defaultValue":
                p = S;
                break;
              case "multiple":
                s = S;
              default:
                Yt(t, e, l, S, a, null);
            }
        e = c, a = p, t.multiple = !!s, e != null ? tr(t, !!s, e, !1) : a != null && tr(t, !!s, a, !0);
        return;
      case "textarea":
        _t("invalid", t), c = l = s = null;
        for (p in a)
          if (a.hasOwnProperty(p) && (S = a[p], S != null))
            switch (p) {
              case "value":
                s = S;
                break;
              case "defaultValue":
                l = S;
                break;
              case "children":
                c = S;
                break;
              case "dangerouslySetInnerHTML":
                if (S != null) throw Error(o(91));
                break;
              default:
                Yt(t, e, p, S, a, null);
            }
        mg(t, s, l, c);
        return;
      case "option":
        for (R in a)
          if (a.hasOwnProperty(R) && (s = a[R], s != null))
            switch (R) {
              case "selected":
                t.selected = s && typeof s != "function" && typeof s != "symbol";
                break;
              default:
                Yt(t, e, R, s, a, null);
            }
        return;
      case "dialog":
        _t("beforetoggle", t), _t("toggle", t), _t("cancel", t), _t("close", t);
        break;
      case "iframe":
      case "object":
        _t("load", t);
        break;
      case "video":
      case "audio":
        for (s = 0; s < eo.length; s++)
          _t(eo[s], t);
        break;
      case "image":
        _t("error", t), _t("load", t);
        break;
      case "details":
        _t("toggle", t);
        break;
      case "embed":
      case "source":
      case "link":
        _t("error", t), _t("load", t);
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
        for (B in a)
          if (a.hasOwnProperty(B) && (s = a[B], s != null))
            switch (B) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, e));
              default:
                Yt(t, e, B, s, a, null);
            }
        return;
      default:
        if (Lc(e)) {
          for (X in a)
            a.hasOwnProperty(X) && (s = a[X], s !== void 0 && Vd(
              t,
              e,
              X,
              s,
              a,
              void 0
            ));
          return;
        }
    }
    for (S in a)
      a.hasOwnProperty(S) && (s = a[S], s != null && Yt(t, e, S, s, a, null));
  }
  var QC = {};
  function JC(t, e, a, s) {
    switch (e) {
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
        var l = null, c = null, p = null, S = null, R = null, B = null, X = null;
        for (Y in a) {
          var $ = a[Y];
          if (a.hasOwnProperty(Y) && $ != null)
            switch (Y) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                R = $;
              default:
                s.hasOwnProperty(Y) || Yt(t, e, Y, null, s, $);
            }
        }
        for (var V in s) {
          var Y = s[V];
          if ($ = a[V], s.hasOwnProperty(V) && (Y != null || $ != null))
            switch (V) {
              case "type":
                Y !== $ && (Bt = !0), c = Y;
                break;
              case "name":
                Y !== $ && (Bt = !0), l = Y;
                break;
              case "checked":
                Y !== $ && (Bt = !0), B = Y;
                break;
              case "defaultChecked":
                Y !== $ && (Bt = !0), X = Y;
                break;
              case "value":
                Y !== $ && (Bt = !0), p = Y;
                break;
              case "defaultValue":
                Y !== $ && (Bt = !0), S = Y;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (Y != null)
                  throw Error(o(137, e));
                break;
              default:
                Y !== $ && Yt(
                  t,
                  e,
                  V,
                  Y,
                  s,
                  $
                );
            }
        }
        jc(
          t,
          p,
          S,
          R,
          B,
          X,
          c,
          l
        );
        return;
      case "select":
        Y = p = S = V = null;
        for (c in a)
          if (R = a[c], a.hasOwnProperty(c) && R != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                Y = R;
              default:
                s.hasOwnProperty(c) || Yt(
                  t,
                  e,
                  c,
                  null,
                  s,
                  R
                );
            }
        for (l in s)
          if (c = s[l], R = a[l], s.hasOwnProperty(l) && (c != null || R != null))
            switch (l) {
              case "value":
                c !== R && (Bt = !0), V = c;
                break;
              case "defaultValue":
                c !== R && (Bt = !0), S = c;
                break;
              case "multiple":
                c !== R && (Bt = !0), p = c;
              default:
                c !== R && Yt(
                  t,
                  e,
                  l,
                  c,
                  s,
                  R
                );
            }
        e = S, a = p, s = Y, V != null ? tr(t, !!a, V, !1) : !!s != !!a && (e != null ? tr(t, !!a, e, !0) : tr(t, !!a, a ? [] : "", !1));
        return;
      case "textarea":
        Y = V = null;
        for (S in a)
          if (l = a[S], a.hasOwnProperty(S) && l != null && !s.hasOwnProperty(S))
            switch (S) {
              case "value":
                break;
              case "children":
                break;
              default:
                Yt(t, e, S, null, s, l);
            }
        for (p in s)
          if (l = s[p], c = a[p], s.hasOwnProperty(p) && (l != null || c != null))
            switch (p) {
              case "value":
                l !== c && (Bt = !0), V = l;
                break;
              case "defaultValue":
                l !== c && (Bt = !0), Y = l;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (l != null) throw Error(o(91));
                break;
              default:
                l !== c && Yt(t, e, p, l, s, c);
            }
        hg(t, V, Y);
        return;
      case "option":
        for (var st in a)
          if (V = a[st], a.hasOwnProperty(st) && V != null && !s.hasOwnProperty(st))
            switch (st) {
              case "selected":
                t.selected = !1;
                break;
              default:
                Yt(
                  t,
                  e,
                  st,
                  null,
                  s,
                  V
                );
            }
        for (R in s)
          if (V = s[R], Y = a[R], s.hasOwnProperty(R) && V !== Y && (V != null || Y != null))
            switch (R) {
              case "selected":
                V !== Y && (Bt = !0), t.selected = V && typeof V != "function" && typeof V != "symbol";
                break;
              default:
                Yt(
                  t,
                  e,
                  R,
                  V,
                  s,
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
        for (var pt in a)
          V = a[pt], a.hasOwnProperty(pt) && V != null && !s.hasOwnProperty(pt) && Yt(t, e, pt, null, s, V);
        for (B in s)
          if (V = s[B], Y = a[B], s.hasOwnProperty(B) && V !== Y && (V != null || Y != null))
            switch (B) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (V != null)
                  throw Error(o(137, e));
                break;
              default:
                Yt(
                  t,
                  e,
                  B,
                  V,
                  s,
                  Y
                );
            }
        return;
      default:
        if (Lc(e)) {
          for (var Dt in a)
            V = a[Dt], a.hasOwnProperty(Dt) && V !== void 0 && !s.hasOwnProperty(Dt) && Vd(
              t,
              e,
              Dt,
              void 0,
              s,
              V
            );
          for (X in s)
            V = s[X], Y = a[X], !s.hasOwnProperty(X) || V === Y || V === void 0 && Y === void 0 || Vd(
              t,
              e,
              X,
              V,
              s,
              Y
            );
          return;
        }
    }
    for (var L in a)
      V = a[L], a.hasOwnProperty(L) && V != null && !s.hasOwnProperty(L) && Yt(t, e, L, null, s, V);
    for ($ in s)
      V = s[$], Y = a[$], !s.hasOwnProperty($) || V === Y || V == null && Y == null || Yt(t, e, $, V, s, Y);
  }
  function T0(t) {
    switch (t) {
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
  function $C() {
    if (typeof performance.getEntriesByType == "function") {
      for (var t = 0, e = 0, a = performance.getEntriesByType("resource"), s = 0; s < a.length; s++) {
        var l = a[s], c = l.transferSize, p = l.initiatorType, S = l.duration;
        if (c && S && T0(p)) {
          for (p = 0, S = l.responseEnd, s += 1; s < a.length; s++) {
            var R = a[s], B = R.startTime;
            if (B > S) break;
            var X = R.transferSize, $ = R.initiatorType;
            X && T0($) && (R = R.responseEnd, p += X * (R < S ? 1 : (S - B) / (R - B)));
          }
          if (--s, e += 8 * (c + p) / (l.duration / 1e3), t++, 10 < t) break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection && (t = navigator.connection.downlink, typeof t == "number") ? t : 5;
  }
  var Ld = null, Bd = null;
  function io(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function E0(t) {
    switch (t) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function A0(t, e) {
    if (t === 0)
      switch (e) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return t === 1 && e === "foreignObject" ? 0 : t;
  }
  function C0(t, e, a, s) {
    return a = io(
      a
    ).createElement(t), a[De] = s, a[Pe] = e, Ne(a, t, e), Te(a), a;
  }
  function Ud(t, e) {
    return t === "textarea" || t === "noscript" || typeof e.children == "string" || typeof e.children == "number" || typeof e.children == "bigint" || typeof e.dangerouslySetInnerHTML == "object" && e.dangerouslySetInnerHTML !== null && e.dangerouslySetInnerHTML.__html != null;
  }
  var kd = null;
  function WC() {
    var t = window.event;
    return t && t.type === "popstate" ? t === kd ? !1 : (kd = t, !0) : (kd = null, !1);
  }
  var Hd = typeof setTimeout == "function" ? setTimeout : void 0, tw = typeof clearTimeout == "function" ? clearTimeout : void 0, w0 = typeof Promise == "function" ? Promise : void 0, D0 = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Hd, ew = typeof queueMicrotask == "function" ? queueMicrotask : typeof w0 < "u" ? function(t) {
    return w0.resolve(null).then(t).catch(nw);
  } : Hd;
  function nw(t) {
    setTimeout(function() {
      throw t;
    });
  }
  function Qi(t) {
    return t === "head";
  }
  function R0(t, e) {
    var a = e, s = 0;
    do {
      var l = a.nextSibling;
      if (t.removeChild(a), l && l.nodeType === 8)
        if (a = l.data, a === "/$" || a === "/&") {
          if (s === 0) {
            t.removeChild(l), Ur(e);
            return;
          }
          s--;
        } else if (a === "$" || a === "$?" || a === "$~" || a === "$!" || a === "&")
          s++;
        else if (a === "html")
          Fd(
            t.ownerDocument.documentElement
          );
        else if (a === "head") {
          a = t.ownerDocument.head, Fd(a);
          for (var c = a.firstChild; c; ) {
            var p = c.nextSibling, S = c.nodeName;
            c[xs] || S === "SCRIPT" || S === "STYLE" || S === "LINK" && c.rel.toLowerCase() === "stylesheet" || a.removeChild(c), c = p;
          }
        } else
          a === "body" && Fd(t.ownerDocument.body);
      a = l;
    } while (a);
    Ur(e);
  }
  function M0(t, e) {
    var a = t;
    t = 0;
    do {
      var s = a.nextSibling;
      if (a.nodeType === 1 ? e ? (a._stashedDisplay = a.style.display, a.style.display = "none") : (a.style.display = a._stashedDisplay || "", a.getAttribute("style") === "" && a.removeAttribute("style")) : a.nodeType === 3 && (e ? (a._stashedText = a.nodeValue, a.nodeValue = "") : a.nodeValue = a._stashedText || ""), s && s.nodeType === 8)
        if (a = s.data, a === "/$") {
          if (t === 0) break;
          t--;
        } else
          a !== "$" && a !== "$?" && a !== "$~" && a !== "$!" || t++;
      a = s;
    } while (a);
  }
  function O0(t, e, a) {
    if (e = CSS.escape(e) !== e ? "r-" + btoa(e).replace(/=/g, "") : e, t.style.viewTransitionName = e, a != null && (t.style.viewTransitionClass = a), a = getComputedStyle(t), a.display === "inline") {
      if (e = t.getClientRects(), e.length === 1) var s = 1;
      else
        for (var l = s = 0; l < e.length; l++) {
          var c = e[l];
          0 < c.width && 0 < c.height && s++;
        }
      s === 1 && (t = t.style, t.display = e.length === 1 ? "inline-block" : "block", t.marginTop = "-" + a.paddingTop, t.marginBottom = "-" + a.paddingBottom);
    }
  }
  function _0(t, e) {
    t = t.style, e = e.style;
    var a = e != null ? e.hasOwnProperty("viewTransitionName") ? e.viewTransitionName : e.hasOwnProperty("view-transition-name") ? e["view-transition-name"] : null : null;
    t.viewTransitionName = a == null || typeof a == "boolean" ? "" : ("" + a).trim(), a = e != null ? e.hasOwnProperty("viewTransitionClass") ? e.viewTransitionClass : e.hasOwnProperty("view-transition-class") ? e["view-transition-class"] : null : null, t.viewTransitionClass = a == null || typeof a == "boolean" ? "" : ("" + a).trim(), t.display === "inline-block" && (e == null ? t.display = t.margin = "" : (a = e.display, t.display = a == null || typeof a == "boolean" ? "" : a, a = e.margin, a != null ? t.margin = a : (a = e.hasOwnProperty("marginTop") ? e.marginTop : e["margin-top"], t.marginTop = a == null || typeof a == "boolean" ? "" : a, e = e.hasOwnProperty("marginBottom") ? e.marginBottom : e["margin-bottom"], t.marginBottom = e == null || typeof e == "boolean" ? "" : e)));
  }
  function iw(t, e, a) {
    return a = a.ownerDocument.defaultView, {
      rect: t,
      abs: e.position === "absolute" || e.position === "fixed",
      clip: e.clipPath !== "none" || e.overflow !== "visible" || e.filter !== "none" || e.mask !== "none" || e.mask !== "none" || e.borderRadius !== "0px",
      view: 0 <= t.bottom && 0 <= t.right && t.top <= a.innerHeight && t.left <= a.innerWidth
    };
  }
  function Pd(t) {
    var e = t.getBoundingClientRect(), a = getComputedStyle(t);
    return iw(e, a, t);
  }
  function aw(t) {
    return t.documentElement.clientHeight;
  }
  function rw(t) {
    this.addEventListener("load", t), this.addEventListener("error", t);
  }
  function sw(t, e, a, s, l, c, p, S, R) {
    var B = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var X = B.startViewTransition({
        update: function() {
          var V = B.defaultView, Y = V.navigation && V.navigation.transition, st = B.fonts.status;
          s();
          var pt = [];
          if (st === "loaded" && (aw(B), B.fonts.status === "loading" && pt.push(B.fonts.ready)), st = pt.length, t !== null)
            for (var Dt = t.suspenseyImages, L = 0, _ = 0; _ < Dt.length; _++) {
              var P = Dt[_];
              if (!P.complete) {
                var J = P.getBoundingClientRect();
                if (0 < J.bottom && 0 < J.right && J.top < V.innerHeight && J.left < V.innerWidth) {
                  if (L += $0(P), L > nu) {
                    pt.length = st;
                    break;
                  }
                  P = new Promise(
                    rw.bind(P)
                  ), pt.push(P);
                }
              }
            }
          if (0 < pt.length)
            return V = Promise.race([
              Promise.all(pt),
              new Promise(function(ft) {
                return setTimeout(ft, 500);
              })
            ]).then(l, l), (Y ? Promise.allSettled([Y.finished, V]) : V).then(c, c);
          if (l(), Y)
            return Y.finished.then(
              c,
              c
            );
          c();
        },
        types: a
      });
      B.__reactViewTransition = X;
      var $ = [];
      return X.ready.then(
        function() {
          for (var V = B.documentElement.getAnimations({
            subtree: !0
          }), Y = 0; Y < V.length; Y++) {
            var st = V[Y], pt = st.effect, Dt = pt.pseudoElement;
            if (Dt != null && Dt.startsWith("::view-transition")) {
              $.push(st), st = pt.getKeyframes();
              for (var L = Dt = void 0, _ = !0, P = 0; P < st.length; P++) {
                var J = st[P], ft = J.width;
                if (Dt === void 0) Dt = ft;
                else if (Dt !== ft) {
                  _ = !1;
                  break;
                }
                if (ft = J.height, L === void 0) L = ft;
                else if (L !== ft) {
                  _ = !1;
                  break;
                }
                delete J.width, delete J.height, J.transform === "none" && delete J.transform;
              }
              _ && Dt !== void 0 && L !== void 0 && (pt.setKeyframes(st), _ = getComputedStyle(
                pt.target,
                pt.pseudoElement
              ), _.width !== Dt || _.height !== L) && (_ = st[0], _.width = Dt, _.height = L, _ = st[st.length - 1], _.width = Dt, _.height = L, pt.setKeyframes(st));
            }
          }
          p();
        },
        function(V) {
          B.__reactViewTransition === X && (B.__reactViewTransition = null);
          try {
            if (typeof V == "object" && V !== null)
              switch (V.name) {
                case "InvalidStateError":
                  (V.message === "View transition was skipped because document visibility state is hidden." || V.message === "Skipping view transition because document visibility state has become hidden." || V.message === "Skipping view transition because viewport size changed." || V.message === "Transition was aborted because of invalid state") && (V = null);
              }
            V !== null && R(V);
          } finally {
            s(), l(), p();
          }
        }
      ), X.finished.finally(function() {
        for (var V = 0; V < $.length; V++)
          $[V].cancel();
        B.__reactViewTransition === X && (B.__reactViewTransition = null), S();
      }), X;
    } catch {
      return s(), l(), p(), null;
    }
  }
  function za(t, e) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + t + "(" + e + ")";
  }
  za.prototype.animate = function(t, e) {
    return e = typeof e == "number" ? { duration: e } : N({}, e), e.pseudoElement = this._selector, this._scope.animate(t, e);
  }, za.prototype.getAnimations = function() {
    for (var t = this._scope, e = this._selector, a = t.getAnimations({ subtree: !0 }), s = [], l = 0; l < a.length; l++) {
      var c = a[l].effect;
      c !== null && c.target === t && c.pseudoElement === e && s.push(a[l]);
    }
    return s;
  }, za.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function N0(t) {
    return {
      name: t,
      group: new za("group", t),
      imagePair: new za("image-pair", t),
      old: new za("old", t),
      new: new za("new", t)
    };
  }
  function sn(t) {
    this._fragmentFiber = t, this._observers = this._eventListeners = null;
  }
  sn.prototype.addEventListener = function(t, e, a) {
    var s = null, l = null;
    if (!(a != null && typeof a != "boolean" && (s = a.signal || null, s !== null && s.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (j0(c, t, e, a) === -1) {
        var p = this, S = e;
        a != null && typeof a != "boolean" && a.once === !0 && (S = function(R) {
          p.removeEventListener(
            t,
            e,
            a
          ), typeof e == "function" ? e.call(this, R) : e.handleEvent(R);
        }), s !== null && (l = p.removeEventListener.bind(
          p,
          t,
          e,
          a
        ), s.addEventListener("abort", l, { once: !0 }), l = s.removeEventListener.bind(s, "abort", l)), s = Nr(a), c.push({
          type: t,
          listener: e,
          optionsOrUseCapture: a,
          attachedListener: S,
          cleanup: l
        }), m(
          this._fragmentFiber.child,
          !1,
          ow,
          t,
          S,
          s
        );
      }
      this._eventListeners = c;
    }
  };
  function ow(t, e, a, s) {
    return C(t).addEventListener(
      e,
      a,
      s
    ), !1;
  }
  sn.prototype.removeEventListener = function(t, e, a) {
    var s = this._eventListeners;
    if (s !== null && (e = j0(
      s,
      t,
      e,
      a
    ), e !== -1)) {
      var l = s[e];
      a = l.attachedListener;
      var c = l.cleanup;
      l = Nr(l.optionsOrUseCapture), m(
        this._fragmentFiber.child,
        !1,
        lw,
        t,
        a,
        l
      ), s.splice(e, 1), c !== null && c();
    }
  };
  function lw(t, e, a, s) {
    return C(t).removeEventListener(
      e,
      a,
      s
    ), !1;
  }
  function Nr(t) {
    return t != null && typeof t != "boolean" && (t.once === !0 || t.signal instanceof AbortSignal) ? { capture: t.capture, passive: t.passive } : t;
  }
  function z0(t) {
    return t == null ? "c=0" : typeof t == "boolean" ? "c=" + (t ? "1" : "0") : "c=" + (t.capture ? "1" : "0");
  }
  function j0(t, e, a, s) {
    if (t.length === 0) return -1;
    s = z0(s);
    for (var l = 0; l < t.length; l++) {
      var c = t[l];
      if (c.type === e && c.listener === a && z0(c.optionsOrUseCapture) === s)
        return l;
    }
    return -1;
  }
  sn.prototype.dispatchEvent = function(t) {
    var e = b(
      this._fragmentFiber
    );
    if (e === null) return !0;
    e = C(e);
    var a = this._eventListeners;
    if (a !== null && 0 < a.length || !t.bubbles) {
      var s = e.nodeType === 9 ? e.createComment("") : document.createTextNode("");
      if (a)
        for (var l = 0; l < a.length; l++) {
          var c = a[l];
          s.addEventListener(
            c.type,
            c.attachedListener,
            Nr(c.optionsOrUseCapture)
          );
        }
      if (e.appendChild(s), t = s.dispatchEvent(t), a)
        for (l = 0; l < a.length; l++)
          c = a[l], s.removeEventListener(
            c.type,
            c.attachedListener,
            Nr(c.optionsOrUseCapture)
          );
      return e.removeChild(s), t;
    }
    return e.dispatchEvent(t);
  }, sn.prototype.focus = function(t) {
    m(
      this._fragmentFiber.child,
      !0,
      V0,
      t,
      void 0,
      void 0
    );
  };
  function V0(t, e) {
    return t.tag === 6 ? !1 : (t = C(t), Sw(t, e));
  }
  sn.prototype.focusLast = function(t) {
    var e = [];
    m(
      this._fragmentFiber.child,
      !0,
      Gd,
      e,
      void 0,
      void 0
    );
    for (var a = e.length - 1; 0 <= a && !V0(e[a], t); a--) ;
  };
  function Gd(t, e) {
    return e.push(t), !1;
  }
  sn.prototype.blur = function() {
    var t = b(
      this._fragmentFiber
    );
    t !== null && (t = C(t), t = io(t).activeElement, t !== null && m(
      this._fragmentFiber.child,
      !1,
      uw,
      t,
      void 0,
      void 0
    ));
  };
  function uw(t, e) {
    return t.tag === 6 ? !1 : (t = C(t), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  sn.prototype.observeUsing = function(t) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(t), m(
      this._fragmentFiber.child,
      !1,
      cw,
      t,
      void 0,
      void 0
    );
  };
  function cw(t, e) {
    return t.tag === 6 || (t = C(t), e.observe(t)), !1;
  }
  sn.prototype.unobserveUsing = function(t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      e.delete(t), m(
        this._fragmentFiber.child,
        !1,
        fw,
        t,
        void 0,
        void 0
      );
      for (var a = e = 0; a < Rn.length; a++) {
        var s = Rn[a];
        s.fragmentInstance === this && s.observer === t ? t.unobserve(s.instance) : Rn[e++] = s;
      }
      Rn.length = e;
    }
  };
  function fw(t, e) {
    return t.tag === 6 || (t = C(t), e.unobserve(t)), !1;
  }
  var Rn = [], qd = !1;
  function dw(t, e, a) {
    Rn.push({
      fragmentInstance: t,
      observer: e,
      instance: a
    }), qd || (qd = !0, xw(function() {
      qd = !1;
      var s = Rn;
      Rn = [];
      for (var l = 0; l < s.length; l++) {
        var c = s[l];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  sn.prototype.getClientRects = function() {
    var t = [];
    return m(
      this._fragmentFiber.child,
      !1,
      hw,
      t,
      void 0,
      void 0
    ), t;
  };
  function hw(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var a = t.ownerDocument.createRange();
      a.selectNodeContents(t), e.push.apply(e, a.getClientRects());
    } else
      t = C(t), e.push.apply(e, t.getClientRects());
    return !1;
  }
  sn.prototype.getRootNode = function(t) {
    var e = b(
      this._fragmentFiber
    );
    return e === null ? this : C(e).getRootNode(t);
  }, sn.prototype.compareDocumentPosition = function(t) {
    var e = b(
      this._fragmentFiber
    );
    if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var a = [];
    m(
      this._fragmentFiber.child,
      !1,
      Gd,
      a,
      void 0,
      void 0
    );
    var s = C(e);
    if (a.length === 0) {
      if (a = s, T(this._fragmentFiber)) {
        t: {
          for (e = this._fragmentFiber.return; e !== null; ) {
            if (e.tag === 4) {
              e = e.stateNode.containerInfo;
              break t;
            }
            if (e.tag === 3 || e.tag === 5 || e.tag === 27)
              break;
            e = e.return;
          }
          e = null;
        }
        e != null && (a = e);
      }
      e = this._fragmentFiber;
      var l = s = a.compareDocumentPosition(t);
      return a === t ? l = Node.DOCUMENT_POSITION_CONTAINS : s & Node.DOCUMENT_POSITION_CONTAINED_BY && (a = w(e)[1], a === null ? l = Node.DOCUMENT_POSITION_PRECEDING : (t = C(a).compareDocumentPosition(
        t
      ), l = t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), l |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    e = C(a[0]), l = C(a[a.length - 1]);
    var c = T(this._fragmentFiber) ? e.parentElement : s;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    s = c.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var p = e.compareDocumentPosition(t), S = l.compareDocumentPosition(t), R = p & Node.DOCUMENT_POSITION_CONTAINED_BY || S & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return S = s && c && p & Node.DOCUMENT_POSITION_FOLLOWING && S & Node.DOCUMENT_POSITION_PRECEDING, e = s && e === t || c && l === t || R || S ? Node.DOCUMENT_POSITION_CONTAINED_BY : !s && e === t || !c && l === t ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : p, e & Node.DOCUMENT_POSITION_DISCONNECTED || e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || mw(
      e,
      this._fragmentFiber,
      a[0],
      a[a.length - 1],
      t
    ) ? e : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function mw(t, e, a, s, l) {
    var c = da(l);
    if (t & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (a = !!c)
        t: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === e || c.alternate === e)) {
              a = !0;
              break t;
            }
            c = c.return;
          }
          a = !1;
        }
      return a;
    }
    if (t & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = l.ownerDocument, l === c || l === c.documentElement || l === c.body;
      t: {
        for (c = e, e = b(e); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== e && c.alternate !== e)) {
            c = !0;
            break t;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return t & Node.DOCUMENT_POSITION_PRECEDING ? ((e = !!c) && !(e = c === a) && (e = K(
      a,
      c,
      I
    ), e === null ? e = !1 : (m(
      e,
      !0,
      z,
      c,
      a
    ), c = O, O = null, e = c !== null)), e) : t & Node.DOCUMENT_POSITION_FOLLOWING ? ((e = !!c) && !(e = c === s) && (e = K(
      s,
      c,
      I
    ), e === null ? e = !1 : (m(
      e,
      !0,
      H,
      c,
      s
    ), c = O, M = O = null, e = c !== null)), e) : !1;
  }
  function L0(t, e) {
    var a = t.ownerDocument.createRange();
    a.selectNodeContents(t), t = a.getBoundingClientRect(), window.scrollTo(
      window.scrollX + t.left,
      e ? window.scrollY + t.top : window.scrollY + t.bottom - window.innerHeight
    );
  }
  sn.prototype.scrollIntoView = function(t) {
    if (typeof t == "object") throw Error(o(566));
    var e = [];
    m(
      this._fragmentFiber.child,
      !1,
      Gd,
      e,
      void 0,
      void 0
    );
    var a = t !== !1;
    if (e.length === 0) {
      var s = w(
        this._fragmentFiber
      );
      if (s = a ? s[1] || s[0] || b(this._fragmentFiber) : s[0] || s[1], s === null) return;
      if (s.tag === 6) {
        t = C(s), L0(t, a);
        return;
      }
      if (s = C(s), s.nodeType !== 9) {
        if (s.nodeType === 11) {
          a = "host" in s ? s.host : null, a !== null && a.scrollIntoView(t);
          return;
        }
        s.scrollIntoView(t);
      }
    }
    for (s = a ? e.length - 1 : 0; s !== (a ? -1 : e.length); ) {
      var l = e[s];
      l.tag === 6 ? (l = C(l), L0(l, a)) : C(l).scrollIntoView(t), s += a ? -1 : 1;
    }
  };
  function pw(t, e) {
    return t = C(t), B0(t, e), !1;
  }
  function B0(t, e) {
    t.reactFragments == null && (t.reactFragments = /* @__PURE__ */ new Set()), t.reactFragments.add(e);
  }
  function U0(t, e) {
    var a = e._eventListeners;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var l = a[s];
        t.addEventListener(
          l.type,
          l.attachedListener,
          Nr(l.optionsOrUseCapture)
        );
      }
    t.nodeType !== 3 && (a = e._observers, a !== null && a.forEach(function(c) {
      for (var p = 0, S = 0; S < Rn.length; S++) {
        var R = Rn[S];
        (R.fragmentInstance !== e || R.observer !== c || R.instance !== t) && (Rn[p++] = R);
      }
      Rn.length = p, c.observe(t);
    }), B0(t, e));
  }
  function gw(t, e) {
    var a = e._eventListeners;
    if (a !== null)
      for (var s = 0; s < a.length; s++) {
        var l = a[s];
        t.removeEventListener(
          l.type,
          l.attachedListener,
          Nr(l.optionsOrUseCapture)
        );
      }
    t.nodeType !== 3 && (a = e._observers, a !== null && a.forEach(function(c) {
      typeof c.rootMargin == "string" ? dw(
        e,
        c,
        t
      ) : c.unobserve(t);
    }), t.reactFragments != null && t.reactFragments.delete(e));
  }
  function Yd(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e; ) {
      var a = e;
      switch (e = e.nextSibling, a.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Yd(a), Yo(a);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (a.rel.toLowerCase() === "stylesheet") continue;
      }
      t.removeChild(a);
    }
  }
  function yw(t, e, a, s) {
    for (; t.nodeType === 1; ) {
      var l = a;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!s && (t.nodeName !== "INPUT" || t.type !== "hidden"))
          break;
      } else if (s) {
        if (!t[xs])
          switch (e) {
            case "meta":
              if (!t.hasAttribute("itemprop")) break;
              return t;
            case "link":
              if (c = t.getAttribute("rel"), c === "stylesheet" && t.hasAttribute("data-precedence"))
                break;
              if (c !== l.rel || t.getAttribute("href") !== (l.href == null || l.href === "" ? null : l.href) || t.getAttribute("crossorigin") !== (l.crossOrigin == null ? null : l.crossOrigin) || t.getAttribute("title") !== (l.title == null ? null : l.title))
                break;
              return t;
            case "style":
              if (t.hasAttribute("data-precedence")) break;
              return t;
            case "script":
              if (c = t.getAttribute("src"), (c !== (l.src == null ? null : l.src) || t.getAttribute("type") !== (l.type == null ? null : l.type) || t.getAttribute("crossorigin") !== (l.crossOrigin == null ? null : l.crossOrigin)) && c && t.hasAttribute("async") && !t.hasAttribute("itemprop"))
                break;
              return t;
            default:
              return t;
          }
      } else if (e === "input" && t.type === "hidden") {
        var c = l.name == null ? null : "" + l.name;
        if (l.type === "hidden" && t.getAttribute("name") === c)
          return t;
      } else return t;
      if (t = vn(t.nextSibling), t === null) break;
    }
    return null;
  }
  function vw(t, e, a) {
    if (e === "") return null;
    for (; t.nodeType !== 3; )
      if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !a || (t = vn(t.nextSibling), t === null)) return null;
    return t;
  }
  function k0(t, e) {
    for (; t.nodeType !== 8; )
      if ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") && !e || (t = vn(t.nextSibling), t === null)) return null;
    return t;
  }
  function Id(t) {
    return t.data === "$?" || t.data === "$~";
  }
  function Xd(t) {
    return t.data === "$!" || t.data === "$?" && t.ownerDocument.readyState !== "loading";
  }
  function bw(t, e) {
    var a = t.ownerDocument;
    if (t.data === "$~") t._reactRetry = e;
    else if (t.data !== "$?" || a.readyState !== "loading")
      e();
    else {
      var s = function() {
        e(), a.removeEventListener("DOMContentLoaded", s);
      };
      a.addEventListener("DOMContentLoaded", s), t._reactRetry = s;
    }
  }
  function vn(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (e = t.data, e === "$" || e === "$!" || e === "$?" || e === "$~" || e === "&" || e === "F!" || e === "F")
          break;
        if (e === "/$" || e === "/&") return null;
      }
    }
    return t;
  }
  var Kd = null;
  function H0(t) {
    t = t.nextSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "/$" || a === "/&") {
          if (e === 0)
            return vn(t.nextSibling);
          e--;
        } else
          a !== "$" && a !== "$!" && a !== "$?" && a !== "$~" && a !== "&" || e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function P0(t) {
    t = t.previousSibling;
    for (var e = 0; t; ) {
      if (t.nodeType === 8) {
        var a = t.data;
        if (a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&") {
          if (e === 0) return t;
          e--;
        } else a !== "/$" && a !== "/&" || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function Sw(t, e) {
    function a() {
      s = !0;
    }
    if (t.ownerDocument.activeElement === t) return !0;
    var s = !1;
    try {
      t.ownerDocument.addEventListener("focus", a, !0), (t.focus || HTMLElement.prototype.focus).call(t, e);
    } finally {
      t.ownerDocument.removeEventListener("focus", a, !0);
    }
    return s;
  }
  function xw(t) {
    D0(function() {
      D0(function(e) {
        return t(e);
      });
    });
  }
  function G0(t, e, a) {
    switch (e = io(a), t) {
      case "html":
        if (t = e.documentElement, !t) throw Error(o(452));
        return t;
      case "head":
        if (t = e.head, !t) throw Error(o(453));
        return t;
      case "body":
        if (t = e.body, !t) throw Error(o(454));
        return t;
      default:
        throw Error(o(451));
    }
  }
  function q0(t, e, a) {
    for (var s in a) {
      var l = a[s];
      a.hasOwnProperty(s) && l != null && Yt(t, e, s, null, QC, l);
    }
    a.dangerouslySetInnerHTML != null && (t.textContent = ""), t.onclick === Hn && (t.onclick = null), Yo(t);
  }
  function Fd(t) {
    for (var e = t.attributes; e.length; )
      t.removeAttributeNode(e[0]);
    Yo(t);
  }
  var bn = /* @__PURE__ */ new Map(), Y0 = /* @__PURE__ */ new Set();
  function ao(t) {
    if (typeof t.getRootNode == "function") {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var vi = gt.d;
  gt.d = {
    f: Tw,
    r: Ew,
    D: Aw,
    C: Cw,
    L: ww,
    m: Dw,
    X: Mw,
    S: Rw,
    M: Ow
  };
  function Tw() {
    var t = vi.f(), e = Kl();
    return t || e;
  }
  function Ew(t) {
    var e = Ja(t);
    e !== null && e.tag === 5 && e.type === "form" ? Xy(e) : vi.r(t);
  }
  var zr = typeof document > "u" ? null : document;
  function I0(t, e, a) {
    var s = zr;
    if (s && typeof e == "string" && e) {
      var l = fn(e);
      l = 'link[rel="' + t + '"][href="' + l + '"]', typeof a == "string" && (l += '[crossorigin="' + a + '"]'), Y0.has(l) || (Y0.add(l), t = { rel: t, crossOrigin: a, href: e }, s.querySelector(l) === null && (e = s.createElement("link"), Ne(e, "link", t), Te(e), s.head.appendChild(e)));
    }
  }
  function Aw(t) {
    vi.D(t), I0("dns-prefetch", t, null);
  }
  function Cw(t, e) {
    vi.C(t, e), I0("preconnect", t, e);
  }
  function ww(t, e, a) {
    vi.L(t, e, a);
    var s = zr;
    if (s && t && e) {
      var l = 'link[rel="preload"][as="' + fn(e) + '"]';
      e === "image" && a && a.imageSrcSet ? (l += '[imagesrcset="' + fn(
        a.imageSrcSet
      ) + '"]', typeof a.imageSizes == "string" && (l += '[imagesizes="' + fn(
        a.imageSizes
      ) + '"]')) : l += '[href="' + fn(t) + '"]';
      var c = l;
      switch (e) {
        case "style":
          c = jr(t);
          break;
        case "script":
          c = Vr(t);
      }
      if (!(bn.has(c) || (t = N(
        {
          rel: "preload",
          href: e === "image" && a && a.imageSrcSet ? void 0 : t,
          as: e
        },
        a
      ), bn.set(c, t), s.querySelector(l) !== null || e === "style" && s.querySelector(ro(c)) || e === "script" && s.querySelector(so(c))))) {
        var p = s.createElement("link");
        Ne(p, "link", t), e === "style" && (p[qo] = !0, p.onload = p.onerror = function() {
          ag(p);
        }), Te(p), s.head.appendChild(p);
      }
    }
  }
  function Dw(t, e) {
    vi.m(t, e);
    var a = zr;
    if (a && t) {
      var s = e && typeof e.as == "string" ? e.as : "script", l = 'link[rel="modulepreload"][as="' + fn(s) + '"][href="' + fn(t) + '"]', c = l;
      switch (s) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Vr(t);
      }
      if (!bn.has(c) && (t = N({ rel: "modulepreload", href: t }, e), bn.set(c, t), a.querySelector(l) === null)) {
        switch (s) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (a.querySelector(so(c)))
              return;
        }
        s = a.createElement("link"), Ne(s, "link", t), Te(s), a.head.appendChild(s);
      }
    }
  }
  function Rw(t, e, a) {
    vi.S(t, e, a);
    var s = zr;
    if (s && t) {
      var l = $a(s).hoistableStyles, c = jr(t);
      e = e || "default";
      var p = l.get(c);
      if (!p) {
        var S = { loading: 0, preload: null };
        if (p = s.querySelector(
          ro(c)
        ))
          S.loading = 5;
        else {
          t = N(
            { rel: "stylesheet", href: t, "data-precedence": e },
            a
          ), (a = bn.get(c)) && Zd(t, a);
          var R = p = s.createElement("link");
          Te(R), Ne(R, "link", t), R._p = new Promise(function(B, X) {
            R.onload = B, R.onerror = X;
          }), R.addEventListener("load", function() {
            S.loading |= 1;
          }), R.addEventListener("error", function() {
            S.loading |= 2;
          }), S.loading |= 4, tu(p, e, s);
        }
        p = {
          type: "stylesheet",
          instance: p,
          count: 1,
          state: S
        }, l.set(c, p);
      }
    }
  }
  function Mw(t, e) {
    vi.X(t, e);
    var a = zr;
    if (a && t) {
      var s = $a(a).hoistableScripts, l = Vr(t), c = s.get(l);
      c || (c = a.querySelector(so(l)), c || (t = N({ src: t, async: !0 }, e), (e = bn.get(l)) && Qd(t, e), c = a.createElement("script"), Te(c), Ne(c, "link", t), a.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(l, c));
    }
  }
  function Ow(t, e) {
    vi.M(t, e);
    var a = zr;
    if (a && t) {
      var s = $a(a).hoistableScripts, l = Vr(t), c = s.get(l);
      c || (c = a.querySelector(so(l)), c || (t = N({ src: t, async: !0, type: "module" }, e), (e = bn.get(l)) && Qd(t, e), c = a.createElement("script"), Te(c), Ne(c, "link", t), a.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, s.set(l, c));
    }
  }
  function X0(t, e, a, s) {
    var l = (l = Un.current) ? ao(l) : null;
    if (!l) throw Error(o(446));
    switch (t) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof a.precedence == "string" && typeof a.href == "string" ? (a = jr(a.href), e = $a(
          l
        ).hoistableStyles, s = e.get(a), s || (s = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, e.set(a, s)), s) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (a.rel === "stylesheet" && typeof a.href == "string" && typeof a.precedence == "string") {
          t = jr(a.href);
          var c = $a(
            l
          ).hoistableStyles, p = c.get(t);
          if (p || (l = l.ownerDocument || l, p = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(t, p), (c = l.querySelector(
            ro(t)
          )) ? c._p || (p.instance = c, p.state.loading = 5) : (c = bn.get(t), c || (c = {
            rel: "preload",
            as: "style",
            href: a.href,
            crossOrigin: a.crossOrigin,
            integrity: a.integrity,
            media: a.media,
            hrefLang: a.hrefLang,
            referrerPolicy: a.referrerPolicy
          }, bn.set(t, c)), _w(
            l,
            t,
            c,
            p.state
          ))), e && s === null)
            throw Error(o(528, ""));
          return p;
        }
        if (e && s !== null)
          throw Error(o(529, ""));
        return null;
      case "script":
        return e = a.async, a = a.src, typeof a == "string" && e && typeof e != "function" && typeof e != "symbol" ? (a = Vr(a), e = $a(
          l
        ).hoistableScripts, s = e.get(a), s || (s = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, e.set(a, s)), s) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(o(444, t));
    }
  }
  function jr(t) {
    return 'href="' + fn(t) + '"';
  }
  function ro(t) {
    return 'link[rel="stylesheet"][' + t + "]";
  }
  function K0(t) {
    return N({}, t, {
      "data-precedence": t.precedence,
      precedence: null
    });
  }
  function _w(t, e, a, s) {
    if (e = t.querySelector(
      'link[rel="preload"][as="style"][' + e + "]"
    )) {
      if (e[qo] !== !0) {
        s.loading = 1;
        return;
      }
    } else
      e = t.createElement("link"), e[qo] = !0, e.onload = e.onerror = ag.bind(null, e), Ne(e, "link", a), Te(e), t.head.appendChild(e);
    s.preload = e, e.addEventListener("load", function() {
      return s.loading |= 1;
    }), e.addEventListener("error", function() {
      return s.loading |= 2;
    });
  }
  function Vr(t) {
    return '[src="' + fn(t) + '"]';
  }
  function so(t) {
    return "script[async]" + t;
  }
  function F0(t, e, a) {
    if (e.count++, e.instance === null)
      switch (e.type) {
        case "style":
          var s = t.querySelector(
            'style[data-href~="' + fn(a.href) + '"]'
          );
          if (s)
            return e.instance = s, Te(s), s;
          var l = N({}, a, {
            "data-href": a.href,
            "data-precedence": a.precedence,
            href: null,
            precedence: null
          });
          return s = (t.ownerDocument || t).createElement(
            "style"
          ), Te(s), Ne(s, "style", l), tu(s, a.precedence, t), e.instance = s;
        case "stylesheet":
          l = jr(a.href);
          var c = t.querySelector(
            ro(l)
          );
          if (c)
            return e.state.loading |= 4, e.instance = c, Te(c), c;
          s = K0(a), (l = bn.get(l)) && Zd(s, l), c = (t.ownerDocument || t).createElement("link"), Te(c);
          var p = c;
          return p._p = new Promise(function(S, R) {
            p.onload = S, p.onerror = R;
          }), Ne(c, "link", s), e.state.loading |= 4, tu(c, a.precedence, t), e.instance = c;
        case "script":
          return c = Vr(a.src), (l = t.querySelector(
            so(c)
          )) ? (e.instance = l, Te(l), l) : (s = a, (l = bn.get(c)) && (s = N({}, a), Qd(s, l)), t = t.ownerDocument || t, l = t.createElement("script"), Te(l), Ne(l, "link", s), t.head.appendChild(l), e.instance = l);
        case "void":
          return null;
        default:
          throw Error(o(443, e.type));
      }
    else
      e.type === "stylesheet" && (e.state.loading & 4) === 0 && (s = e.instance, e.state.loading |= 4, tu(s, a.precedence, t));
    return e.instance;
  }
  function tu(t, e, a) {
    for (var s = a.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), l = s.length ? s[s.length - 1] : null, c = l, p = 0; p < s.length; p++) {
      var S = s[p];
      if (S.dataset.precedence === e) c = S;
      else if (c !== l) break;
    }
    c ? c.parentNode.insertBefore(t, c.nextSibling) : (e = a.nodeType === 9 ? a.head : a, e.insertBefore(t, e.firstChild));
  }
  function Zd(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.title == null && (t.title = e.title);
  }
  function Qd(t, e) {
    t.crossOrigin == null && (t.crossOrigin = e.crossOrigin), t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy), t.integrity == null && (t.integrity = e.integrity);
  }
  var eu = null;
  function Z0(t, e, a) {
    if (eu === null) {
      var s = /* @__PURE__ */ new Map(), l = eu = /* @__PURE__ */ new Map();
      l.set(a, s);
    } else
      l = eu, s = l.get(a), s || (s = /* @__PURE__ */ new Map(), l.set(a, s));
    if (s.has(t)) return s;
    for (s.set(t, null), a = a.getElementsByTagName(t), l = 0; l < a.length; l++) {
      var c = a[l];
      if (!(c[xs] || c[De] || t === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var p = c.getAttribute(e) || "";
        p = t + p;
        var S = s.get(p);
        S ? S.push(c) : s.set(p, [c]);
      }
    }
    return s;
  }
  function Jd(t, e, a) {
    t = t.ownerDocument || t, t.head.insertBefore(
      a,
      e === "title" ? t.querySelector("head > title") : null
    );
  }
  function Nw(t, e, a) {
    if (a === 1 || e.itemProp != null) return !1;
    switch (t) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof e.precedence != "string" || typeof e.href != "string" || e.href === "")
          break;
        return !0;
      case "link":
        if (typeof e.rel != "string" || typeof e.href != "string" || e.href === "" || e.onLoad || e.onError)
          break;
        switch (e.rel) {
          case "stylesheet":
            return t = e.disabled, typeof e.precedence == "string" && t == null;
          default:
            return !0;
        }
      case "script":
        if (e.async && typeof e.async != "function" && typeof e.async != "symbol" && !e.onLoad && !e.onError && e.src && typeof e.src == "string")
          return !0;
    }
    return !1;
  }
  function Q0(t, e) {
    return t === "img" && e.src != null && e.src !== "" && e.onLoad == null && e.loading !== "lazy";
  }
  function J0(t) {
    return !(t.type === "stylesheet" && (t.state.loading & 3) === 0);
  }
  function $0(t) {
    return (t.width || 100) * (t.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function W0(t, e) {
    typeof e.decode == "function" && (t.imgCount++, e.complete || (t.imgBytes += $0(e), t.suspenseyImages.push(e)), t = Vw.bind(t), e.decode().then(t, t));
  }
  function zw(t, e, a, s) {
    if (a.type === "stylesheet" && (typeof s.media != "string" || matchMedia(s.media).matches !== !1) && (a.state.loading & 4) === 0) {
      if (a.instance === null) {
        var l = jr(s.href), c = e.querySelector(
          ro(l)
        );
        if (c) {
          e = c._p, e !== null && typeof e == "object" && typeof e.then == "function" && (t.count++, t = oo.bind(t), e.then(t, t)), a.state.loading |= 4, a.instance = c, Te(c);
          return;
        }
        c = e.ownerDocument || e, s = K0(s), (l = bn.get(l)) && Zd(s, l), c = c.createElement("link"), Te(c);
        var p = c;
        p._p = new Promise(function(S, R) {
          p.onload = S, p.onerror = R;
        }), Ne(c, "link", s), a.instance = c;
      }
      t.stylesheets === null && (t.stylesheets = /* @__PURE__ */ new Map()), t.stylesheets.set(a, e), (e = a.state.preload) && (a.state.loading & 3) === 0 && (t.count++, a = oo.bind(t), e.addEventListener("load", a), e.addEventListener("error", a));
    }
  }
  var nu = 0;
  function jw(t, e) {
    return t.stylesheets && t.count === 0 && au(t, t.stylesheets), 0 < t.count || 0 < t.imgCount ? function(a) {
      var s = setTimeout(function() {
        if (t.stylesheets && au(t, t.stylesheets), t.unsuspend) {
          var c = t.unsuspend;
          t.unsuspend = null, c();
        }
      }, 6e4 + e);
      0 < t.imgBytes && nu === 0 && (nu = 62500 * $C());
      var l = setTimeout(
        function() {
          if (t.waitingForImages = !1, t.count === 0 && (t.stylesheets && au(t, t.stylesheets), t.unsuspend)) {
            var c = t.unsuspend;
            t.unsuspend = null, c();
          }
        },
        (t.imgBytes > nu ? 50 : 800) + e
      );
      return t.unsuspend = a, function() {
        t.unsuspend = null, clearTimeout(s), clearTimeout(l);
      };
    } : null;
  }
  function tb(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) au(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        t.unsuspend = null, e();
      }
    }
  }
  function oo() {
    this.count--, tb(this);
  }
  function Vw() {
    this.imgCount--, tb(this);
  }
  var iu = null;
  function au(t, e) {
    t.stylesheets = null, t.unsuspend !== null && (t.count++, iu = /* @__PURE__ */ new Map(), e.forEach(Lw, t), iu = null, oo.call(t));
  }
  function Lw(t, e) {
    if (!(e.state.loading & 4)) {
      var a = iu.get(t);
      if (a) var s = a.get(null);
      else {
        a = /* @__PURE__ */ new Map(), iu.set(t, a);
        for (var l = t.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < l.length; c++) {
          var p = l[c];
          (p.nodeName === "LINK" || p.getAttribute("media") !== "not all") && (a.set(p.dataset.precedence, p), s = p);
        }
        s && a.set(null, s);
      }
      l = e.instance, p = l.getAttribute("data-precedence"), c = a.get(p) || s, c === s && a.set(null, l), a.set(p, l), this.count++, s = oo.bind(this), l.addEventListener("load", s), l.addEventListener("error", s), c ? c.parentNode.insertBefore(l, c.nextSibling) : (t = t.nodeType === 9 ? t.head : t, t.insertBefore(l, t.firstChild)), e.state.loading |= 4;
    }
  }
  var Lr = {
    $$typeof: at,
    Provider: null,
    Consumer: null,
    _currentValue: Ut,
    _currentValue2: Ut,
    _threadCount: 0
  };
  function Bw(t, e, a, s, l, c, p, S, R) {
    this.tag = 1, this.containerInfo = t, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Oc(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Oc(0), this.hiddenUpdates = Oc(null), this.identifierPrefix = s, this.onUncaughtError = l, this.onCaughtError = c, this.onRecoverableError = p, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = R, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function eb(t, e, a, s, l, c, p, S, R, B, X, $) {
    return t = new Bw(
      t,
      e,
      a,
      p,
      R,
      B,
      X,
      $,
      S
    ), e = 1, c === !0 && (e |= 24), c = Ge(3, null, null, e), t.current = c, c.stateNode = t, e = df(), e.refCount++, t.pooledCache = e, e.refCount++, c.memoizedState = {
      element: s,
      isDehydrated: a,
      cache: e
    }, gf(c), t;
  }
  function nb(t) {
    return t ? (t = lr, t) : lr;
  }
  function ib(t, e, a, s, l, c) {
    l = nb(l), s.context === null ? s.context = l : s.pendingContext = l, s = Ui(e), s.payload = { element: a }, c = c === void 0 ? null : c, c !== null && (s.callback = c), a = ki(t, s, e), a !== null && (Xe(a, t, e), Us(a, t, e));
  }
  function ab(t, e) {
    if (t = t.memoizedState, t !== null && t.dehydrated !== null) {
      var a = t.retryLane;
      t.retryLane = a !== 0 && a < e ? a : e;
    }
  }
  function $d(t, e) {
    ab(t, e), (t = t.alternate) && ab(t, e);
  }
  function rb(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = ga(t, 67108864);
      e !== null && Xe(e, t, 67108864), $d(t, 67108864);
    }
  }
  function sb(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = rn();
      e = _c(e);
      var a = ga(t, e);
      a !== null && Xe(a, t, e), $d(t, e);
    }
  }
  var Br = !0;
  function Uw(t, e, a, s) {
    var l = rt.T;
    rt.T = null;
    var c = gt.p;
    try {
      gt.p = 2, Wd(t, e, a, s);
    } finally {
      gt.p = c, rt.T = l;
    }
  }
  function kw(t, e, a, s) {
    var l = rt.T;
    rt.T = null;
    var c = gt.p;
    try {
      gt.p = 8, Wd(t, e, a, s);
    } finally {
      gt.p = c, rt.T = l;
    }
  }
  function Wd(t, e, a, s) {
    if (Br) {
      var l = th(s);
      if (l === null)
        jd(
          t,
          e,
          s,
          ru,
          a
        ), lb(t, s);
      else if (Pw(
        l,
        t,
        e,
        a,
        s
      ))
        s.stopPropagation();
      else if (lb(t, s), e & 4 && -1 < Hw.indexOf(t)) {
        for (; l !== null; ) {
          var c = Ja(l);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var p = fa(c.pendingLanes);
                  if (p !== 0) {
                    var S = c;
                    for (S.pendingLanes |= 2, S.entangledLanes |= 2; p; ) {
                      var R = 1 << 31 - Je(p);
                      S.entanglements[1] |= R, p &= ~R;
                    }
                    Qn(c), (kt & 6) === 0 && (Yl = Ze() + 500, to(0));
                  }
                }
                break;
              case 31:
              case 13:
                S = ga(c, 2), S !== null && Xe(S, c, 2), Kl(), $d(c, 2);
            }
          if (c = th(s), c === null && jd(
            t,
            e,
            s,
            ru,
            a
          ), c === l) break;
          l = c;
        }
        l !== null && s.stopPropagation();
      } else
        jd(
          t,
          e,
          s,
          null,
          a
        );
    }
  }
  function th(t) {
    return t = Uc(t), eh(t);
  }
  var ru = null;
  function eh(t) {
    if (ru = null, t = da(t), t !== null) {
      var e = f(t);
      if (e === null) t = null;
      else {
        var a = e.tag;
        if (a === 13) {
          if (t = d(e), t !== null) return t;
          t = null;
        } else if (a === 31) {
          if (t = h(e), t !== null) return t;
          t = null;
        } else if (a === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return ru = t, null;
  }
  function ob(t) {
    switch (t) {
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
        switch ($2()) {
          case Xp:
            return 2;
          case Kp:
            return 8;
          case Uo:
          case W2:
            return 32;
          case Fp:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var nh = !1, Ji = null, $i = null, Wi = null, lo = /* @__PURE__ */ new Map(), uo = /* @__PURE__ */ new Map(), ta = [], Hw = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function lb(t, e) {
    switch (t) {
      case "focusin":
      case "focusout":
        Ji = null;
        break;
      case "dragenter":
      case "dragleave":
        $i = null;
        break;
      case "mouseover":
      case "mouseout":
        Wi = null;
        break;
      case "pointerover":
      case "pointerout":
        lo.delete(e.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        uo.delete(e.pointerId);
    }
  }
  function co(t, e, a, s, l, c) {
    return t === null || t.nativeEvent !== c ? (t = {
      blockedOn: e,
      domEventName: a,
      eventSystemFlags: s,
      nativeEvent: c,
      targetContainers: [l]
    }, e !== null && (e = Ja(e), e !== null && rb(e)), t) : (t.eventSystemFlags |= s, e = t.targetContainers, l !== null && e.indexOf(l) === -1 && e.push(l), t);
  }
  function Pw(t, e, a, s, l) {
    switch (e) {
      case "focusin":
        return Ji = co(
          Ji,
          t,
          e,
          a,
          s,
          l
        ), !0;
      case "dragenter":
        return $i = co(
          $i,
          t,
          e,
          a,
          s,
          l
        ), !0;
      case "mouseover":
        return Wi = co(
          Wi,
          t,
          e,
          a,
          s,
          l
        ), !0;
      case "pointerover":
        var c = l.pointerId;
        return lo.set(
          c,
          co(
            lo.get(c) || null,
            t,
            e,
            a,
            s,
            l
          )
        ), !0;
      case "gotpointercapture":
        return c = l.pointerId, uo.set(
          c,
          co(
            uo.get(c) || null,
            t,
            e,
            a,
            s,
            l
          )
        ), !0;
    }
    return !1;
  }
  function ub(t) {
    var e = da(t.target);
    if (e !== null) {
      var a = f(e);
      if (a !== null) {
        if (e = a.tag, e === 13) {
          if (e = d(a), e !== null) {
            t.blockedOn = e, eg(t.priority, function() {
              sb(a);
            });
            return;
          }
        } else if (e === 31) {
          if (e = h(a), e !== null) {
            t.blockedOn = e, eg(t.priority, function() {
              sb(a);
            });
            return;
          }
        } else if (e === 3 && a.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = a.tag === 3 ? a.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function su(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length; ) {
      var a = th(t.nativeEvent);
      if (a === null) {
        a = t.nativeEvent;
        var s = new a.constructor(
          a.type,
          a
        );
        Bc = s, a.target.dispatchEvent(s), Bc = null;
      } else
        return e = Ja(a), e !== null && rb(e), t.blockedOn = a, !1;
      e.shift();
    }
    return !0;
  }
  function cb(t, e, a) {
    su(t) && a.delete(e);
  }
  function Gw() {
    nh = !1, Ji !== null && su(Ji) && (Ji = null), $i !== null && su($i) && ($i = null), Wi !== null && su(Wi) && (Wi = null), lo.forEach(cb), uo.forEach(cb);
  }
  function ou(t, e) {
    t.blockedOn === e && (t.blockedOn = null, nh || (nh = !0, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      Gw
    )));
  }
  var lu = null;
  function fb(t) {
    lu !== t && (lu = t, n.unstable_scheduleCallback(
      n.unstable_NormalPriority,
      function() {
        lu === t && (lu = null);
        for (var e = 0; e < t.length; e += 3) {
          var a = t[e], s = t[e + 1], l = t[e + 2];
          if (typeof s != "function") {
            if (eh(s || a) === null)
              continue;
            break;
          }
          var c = Ja(a);
          c !== null && (t.splice(e, 3), e -= 3, Bf(
            c,
            {
              pending: !0,
              data: l,
              method: a.method,
              action: s
            },
            s,
            l
          ));
        }
      }
    ));
  }
  function Ur(t) {
    function e(R) {
      return ou(R, t);
    }
    Ji !== null && ou(Ji, t), $i !== null && ou($i, t), Wi !== null && ou(Wi, t), lo.forEach(e), uo.forEach(e);
    for (var a = 0; a < ta.length; a++) {
      var s = ta[a];
      s.blockedOn === t && (s.blockedOn = null);
    }
    for (; 0 < ta.length && (a = ta[0], a.blockedOn === null); )
      ub(a), a.blockedOn === null && ta.shift();
    if (a = (t.ownerDocument || t).$$reactFormReplay, a != null)
      for (s = 0; s < a.length; s += 3) {
        var l = a[s], c = a[s + 1], p = l[Pe] || null;
        if (typeof c == "function")
          p || fb(a);
        else if (p) {
          var S = null;
          if (c && c.hasAttribute("formAction")) {
            if (l = c, p = c[Pe] || null)
              S = p.formAction;
            else if (eh(l) !== null) continue;
          } else S = p.action;
          typeof S == "function" ? a[s + 1] = S : (a.splice(s, 3), s -= 3), fb(a);
        }
      }
  }
  function db() {
    function t(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(p) {
            return l = p;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function e() {
      l !== null && (l(), l = null), s || setTimeout(a, 20);
    }
    function a() {
      if (!s && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var s = !1, l = null;
      return navigation.addEventListener("navigate", t), navigation.addEventListener("navigatesuccess", e), navigation.addEventListener("navigateerror", e), setTimeout(a, 100), function() {
        s = !0, navigation.removeEventListener("navigate", t), navigation.removeEventListener("navigatesuccess", e), navigation.removeEventListener("navigateerror", e), l !== null && (l(), l = null);
      };
    }
  }
  function ih(t) {
    this._internalRoot = t;
  }
  uu.prototype.render = ih.prototype.render = function(t) {
    var e = this._internalRoot;
    if (e === null) throw Error(o(409));
    var a = e.current, s = rn();
    ib(a, s, t, e, null, null);
  }, uu.prototype.unmount = ih.prototype.unmount = function() {
    var t = this._internalRoot;
    if (t !== null) {
      this._internalRoot = null;
      var e = t.containerInfo;
      ib(t.current, 2, null, t, null, null), Kl(), e[Qa] = null;
    }
  };
  function uu(t) {
    this._internalRoot = t;
  }
  uu.prototype.unstable_scheduleHydration = function(t) {
    if (t) {
      var e = tg();
      t = { blockedOn: null, target: t, priority: e };
      for (var a = 0; a < ta.length && e !== 0 && e < ta[a].priority; a++) ;
      ta.splice(a, 0, t), a === 0 && ub(t);
    }
  };
  var hb = i.version;
  if (hb !== "19.3.1")
    throw Error(
      o(
        527,
        hb,
        "19.3.1"
      )
    );
  gt.findDOMNode = function(t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == "function" ? Error(o(188)) : (t = Object.keys(t).join(","), Error(o(268, t)));
    return t = g(e), t = t !== null ? v(t) : null, t = t === null ? null : t.stateNode, t;
  };
  var qw = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: rt,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var cu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!cu.isDisabled && cu.supportsFiber)
      try {
        vs = cu.inject(
          qw
        ), Qe = cu;
      } catch {
      }
  }
  return ho.createRoot = function(t, e) {
    if (!u(t)) throw Error(o(299));
    var a = !1, s = "", l = nv, c = iv, p = av;
    return e != null && (e.unstable_strictMode === !0 && (a = !0), e.identifierPrefix !== void 0 && (s = e.identifierPrefix), e.onUncaughtError !== void 0 && (l = e.onUncaughtError), e.onCaughtError !== void 0 && (c = e.onCaughtError), e.onRecoverableError !== void 0 && (p = e.onRecoverableError)), e = eb(
      t,
      1,
      !1,
      null,
      null,
      a,
      s,
      null,
      l,
      c,
      p,
      db
    ), t[Qa] = e.current, zd(t), new ih(e);
  }, ho.hydrateRoot = function(t, e, a) {
    if (!u(t)) throw Error(o(299));
    var s = !1, l = "", c = nv, p = iv, S = av, R = null;
    return a != null && (a.unstable_strictMode === !0 && (s = !0), a.identifierPrefix !== void 0 && (l = a.identifierPrefix), a.onUncaughtError !== void 0 && (c = a.onUncaughtError), a.onCaughtError !== void 0 && (p = a.onCaughtError), a.onRecoverableError !== void 0 && (S = a.onRecoverableError), a.formState !== void 0 && (R = a.formState)), e = eb(
      t,
      1,
      !0,
      e,
      a ?? null,
      s,
      l,
      R,
      c,
      p,
      S,
      db
    ), e.context = nb(null), a = e.current, s = rn(), s = _c(s), l = Ui(s), l.callback = null, ki(a, l, s), a = s, e.current.lanes = a, Ss(e, a), Qn(e), t[Qa] = e.current, zd(t), new uu(e);
  }, ho.version = "19.3.1", ho;
}
var Eb;
function tD() {
  if (Eb) return rh.exports;
  Eb = 1;
  function n() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
      } catch (i) {
        console.error(i);
      }
  }
  return n(), rh.exports = Ww(), rh.exports;
}
var eD = tD(), Rm = IS(), x = Dm();
const nD = /* @__PURE__ */ Xw(x), Xa = /* @__PURE__ */ Iw({
  __proto__: null,
  default: nD
}, [x]), Mm = /* @__PURE__ */ x.createContext({});
function cs(n) {
  const i = x.useRef(null);
  return i.current === null && (i.current = n()), i.current;
}
const iD = typeof window < "u", ss = iD ? x.useLayoutEffect : x.useEffect, ic = /* @__PURE__ */ x.createContext(null);
function Om(n, i) {
  n.indexOf(i) === -1 && n.push(i);
}
function Ha(n, i) {
  const r = n.indexOf(i);
  r > -1 && n.splice(r, 1);
}
const ii = (n, i, r) => r > i ? i : r < n ? n : r, jn = {}, _m = (n) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(n), Nm = (n) => typeof n == "object" && n !== null, zm = (n) => /^0[^.\s]+$/u.test(n);
// @__NO_SIDE_EFFECTS__
function aD(n) {
  let i;
  return () => (i === void 0 && (i = n()), i);
}
const zn = /* @__NO_SIDE_EFFECTS__ */ (n) => n, os = (...n) => n.reduce((i, r) => (o) => r(i(o))), ra = /* @__NO_SIDE_EFFECTS__ */ (n, i, r) => {
  const o = i - n;
  return o ? (r - n) / o : 1;
};
class Pu {
  constructor() {
    this.subscriptions = [];
  }
  add(i) {
    return Om(this.subscriptions, i), () => this.remove(i);
  }
  remove(i) {
    Ha(this.subscriptions, i);
  }
  notify(i, r, o) {
    const u = this.subscriptions.length;
    if (u)
      if (u === 1)
        this.subscriptions[0](i, r, o);
      else
        for (let f = 0; f < u; f++) {
          const d = this.subscriptions[f];
          d && d(i, r, o);
        }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
const He = /* @__NO_SIDE_EFFECTS__ */ (n) => n * 1e3, ln = /* @__NO_SIDE_EFFECTS__ */ (n) => n / 1e3, XS = /* @__NO_SIDE_EFFECTS__ */ (n, i) => i ? n * (1e3 / i) : 0, rD = (n, i, r) => {
  const o = i - n;
  return ((r - n) % o + o) % o + n;
}, ch = (n, i, r) => n * (3 * (1 - n) * ((1 - n) * i + n * r) + n * n);
// @__NO_SIDE_EFFECTS__
function zo(n, i, r, o) {
  return n === i && r === o ? zn : (u) => {
    let f = 0, d = 1, h = u;
    for (let y = 0; ; y++) {
      h >= f && h <= d || (h = (f + d) / 2);
      const g = ch(h, n, r) - u;
      if (g * g < 1e-28 || y === 40)
        break;
      g > 0 ? d = h : f = h, h -= g * 1e-7 / (ch(h + 1e-7, n, r) - u - g);
    }
    return ch(h, i, o);
  };
}
const KS = /* @__NO_SIDE_EFFECTS__ */ (n) => (i) => i <= 0.5 ? n(2 * i) / 2 : (2 - n(2 * (1 - i))) / 2, jm = /* @__NO_SIDE_EFFECTS__ */ (n) => (i) => 1 - n(1 - i), FS = /* @__PURE__ */ zo(0.33, 1.53, 0.69, 0.99), Vm = /* @__PURE__ */ jm(FS), ZS = /* @__PURE__ */ KS(Vm), QS = (n) => n >= 1 ? 1 : (n *= 2) < 1 ? 0.5 * Vm(n) : 0.5 * (2 - Math.pow(2, -10 * (n - 1))), Lm = (n) => 1 - Math.sin(Math.acos(n)), JS = /* @__PURE__ */ jm(Lm), $S = /* @__PURE__ */ KS(Lm), sD = /* @__PURE__ */ zo(0.42, 0, 1, 1), oD = /* @__PURE__ */ zo(0, 0, 0.58, 1), Bm = /* @__PURE__ */ zo(0.42, 0, 0.58, 1), WS = /* @__NO_SIDE_EFFECTS__ */ (n) => Array.isArray(n) && typeof n[0] != "number";
// @__NO_SIDE_EFFECTS__
function tx(n, i) {
  return /* @__PURE__ */ WS(n) ? n[rD(0, n.length, i)] : n;
}
const Um = /* @__NO_SIDE_EFFECTS__ */ (n) => Array.isArray(n) && typeof n[0] == "number", lD = {
  linear: zn,
  easeIn: sD,
  easeInOut: Bm,
  easeOut: oD,
  circIn: Lm,
  circInOut: $S,
  circOut: JS,
  backIn: Vm,
  backInOut: ZS,
  backOut: FS,
  anticipate: QS
}, uD = (n) => typeof n == "string", Ab = (n) => {
  if (/* @__PURE__ */ Um(n)) {
    const [i, r, o, u] = n;
    return /* @__PURE__ */ zo(i, r, o, u);
  } else if (uD(n))
    return lD[n];
  return n;
}, be = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
};
let Au;
function cD() {
  Au = void 0;
}
const $t = {
  now: () => (Au === void 0 && $t.set(be.isProcessing || jn.useManualTiming ? be.timestamp : performance.now()), Au),
  set: (n) => {
    Au = n, queueMicrotask(cD);
  }
}, ts = (n) => Math.round(n * 1e5) / 1e5, ex = (n) => (i) => typeof i == "string" && i.startsWith(n), nx = /* @__PURE__ */ ex("--"), fD = /* @__PURE__ */ ex("var(--"), ac = (n) => fD(n) ? dD.test(n.split("/*")[0].trim()) : !1, dD = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function fh(n) {
  return typeof n != "string" ? !1 : n.split("/*")[0].includes("var(--");
}
const fs = {
  test: (n) => typeof n == "number",
  parse: parseFloat,
  transform: (n) => n
}, Eo = {
  ...fs,
  transform: (n) => ii(0, 1, n)
}, fu = {
  ...fs,
  default: 1
}, km = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function hD(n) {
  return n == null;
}
const mD = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Hm = (n, i) => (r) => !!(typeof r == "string" && mD.test(r) && r.startsWith(n) || i && !hD(r) && Object.prototype.hasOwnProperty.call(r, i)), ix = (n, i, r) => (o) => {
  if (typeof o != "string")
    return o;
  const [u, f, d, h] = o.match(km);
  return {
    [n]: parseFloat(u),
    [i]: parseFloat(f),
    [r]: parseFloat(d),
    alpha: h !== void 0 ? parseFloat(h) : 1
  };
}, pD = (n) => ii(0, 255, n), dh = {
  ...fs,
  transform: (n) => Math.round(pD(n))
}, La = {
  test: /* @__PURE__ */ Hm("rgb", "red"),
  parse: /* @__PURE__ */ ix("red", "green", "blue"),
  transform: ({ red: n, green: i, blue: r, alpha: o = 1 }) => "rgba(" + dh.transform(n) + ", " + dh.transform(i) + ", " + dh.transform(r) + ", " + ts(Eo.transform(o)) + ")"
}, du = (n, i, r) => {
  const o = n.substring(1 + i * r, 1 + (i + 1) * r);
  return r > 1 ? o : o + o;
};
function gD(n) {
  const i = n.length > 5 ? 2 : 1, r = du(n, 3, i);
  return {
    red: parseInt(du(n, 0, i), 16),
    green: parseInt(du(n, 1, i), 16),
    blue: parseInt(du(n, 2, i), 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Ph = {
  test: /* @__PURE__ */ Hm("#"),
  parse: gD,
  transform: La.transform
}, jo = /* @__NO_SIDE_EFFECTS__ */ (n) => ({
  test: (i) => typeof i == "string" && i.endsWith(n) && i.split(" ").length === 1,
  parse: parseFloat,
  transform: (i) => `${i}${n}`
}), Si = /* @__PURE__ */ jo("deg"), ti = /* @__PURE__ */ jo("%"), mt = /* @__PURE__ */ jo("px"), yD = /* @__PURE__ */ jo("vh"), vD = /* @__PURE__ */ jo("vw"), Cb = {
  ...ti,
  parse: (n) => ti.parse(n) / 100,
  transform: (n) => ti.transform(n * 100)
}, Fr = {
  test: /* @__PURE__ */ Hm("hsl", "hue"),
  parse: /* @__PURE__ */ ix("hue", "saturation", "lightness"),
  transform: ({ hue: n, saturation: i, lightness: r, alpha: o = 1 }) => "hsla(" + Math.round(n) + ", " + ti.transform(ts(i)) + ", " + ti.transform(ts(r)) + ", " + ts(Eo.transform(o)) + ")"
}, Se = {
  test: (n) => La.test(n) || Ph.test(n) || Fr.test(n),
  parse: (n) => La.test(n) ? La.parse(n) : Fr.test(n) ? Fr.parse(n) : Ph.parse(n),
  transform: (n) => typeof n == "string" ? n : n.hasOwnProperty("red") ? La.transform(n) : Fr.transform(n),
  getAnimatableNone: (n) => {
    const i = Se.parse(n);
    return i.alpha = 0, Se.transform(i);
  }
}, bD = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, ax = /* @__PURE__ */ new RegExp(km.source), rx = /* @__PURE__ */ new RegExp(bD.source, "i");
function SD(n) {
  return isNaN(n) && typeof n == "string" && (ax.test(n) || rx.test(n));
}
const sx = "number", ox = "color", xD = "var", TD = "var(", wb = "${}", ED = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?![a-z]*\()/giu;
function AD(n) {
  const i = n.toString();
  return ax.test(i) || rx.test(i);
}
function Ao(n) {
  const i = n.toString(), r = [], o = {
    color: [],
    number: [],
    var: []
  }, u = [];
  let f = 0;
  const h = i.replace(ED, (y) => (Se.test(y) ? (o.color.push(f), u.push(ox), r.push(Se.parse(y))) : y.startsWith(TD) ? (o.var.push(f), u.push(xD), r.push(y)) : (o.number.push(f), u.push(sx), r.push(parseFloat(y))), ++f, wb)).split(wb);
  return { values: r, split: h, indexes: o, types: u };
}
function CD(n) {
  return Ao(n).values;
}
function Pm({ split: n, types: i }) {
  const r = n.length;
  return (o) => {
    let u = "";
    for (let f = 0; f < r; f++)
      if (u += n[f], o[f] !== void 0) {
        const d = i[f];
        d === sx ? u += ts(o[f]) : d === ox ? u += Se.transform(o[f]) : u += o[f];
      }
    return u;
  };
}
function wD(n) {
  return Pm(Ao(n));
}
const DD = (n) => typeof n == "number" ? 0 : Se.test(n) ? Se.getAnimatableNone(n) : n, RD = (n, i) => typeof n == "number" ? i?.trim().endsWith("/") ? n : 0 : DD(n);
function MD(n) {
  const i = Ao(n);
  return Pm(i)(i.values.map((o, u) => RD(o, i.split[u])));
}
const xn = {
  test: SD,
  parse: CD,
  createTransformer: wD,
  getAnimatableNone: MD
};
function hh(n, i, r) {
  return r < 0 && (r += 1), r > 1 && (r -= 1), r < 1 / 6 ? n + (i - n) * 6 * r : r < 1 / 2 ? i : r < 2 / 3 ? n + (i - n) * (2 / 3 - r) * 6 : n;
}
function OD({ hue: n, saturation: i, lightness: r, alpha: o }) {
  n /= 360, i /= 100, r /= 100;
  let u = 0, f = 0, d = 0;
  if (!i)
    u = f = d = r;
  else {
    const h = r < 0.5 ? r * (1 + i) : r + i - r * i, y = 2 * r - h;
    u = hh(y, h, n + 1 / 3), f = hh(y, h, n), d = hh(y, h, n - 1 / 3);
  }
  return {
    red: Math.round(u * 255),
    green: Math.round(f * 255),
    blue: Math.round(d * 255),
    alpha: o
  };
}
function Gu(n, i) {
  return (r) => r > 0 ? i : n;
}
const Xt = (n, i, r) => n + (i - n) * r, mh = (n, i, r) => {
  const o = n * n, u = r * (i * i - o) + o;
  return u < 0 ? 0 : Math.sqrt(u);
}, _D = [Ph, La, Fr], ND = (n) => _D.find((i) => i.test(n));
function Db(n) {
  const i = ND(n);
  if (!i)
    return !1;
  let r = i.parse(n);
  return i === Fr && (r = OD(r)), r;
}
const Rb = (n, i) => {
  const r = Db(n), o = Db(i);
  if (!r || !o)
    return Gu(n, i);
  const u = { ...r };
  return (f) => (u.red = mh(r.red, o.red, f), u.green = mh(r.green, o.green, f), u.blue = mh(r.blue, o.blue, f), u.alpha = Xt(r.alpha, o.alpha, f), La.transform(u));
}, Gh = /* @__PURE__ */ new Set(["none", "hidden"]);
function zD(n, i) {
  return Gh.has(n) ? (r) => r <= 0 ? n : i : (r) => r >= 1 ? i : n;
}
function jD(n, i) {
  return (r) => Xt(n, i, r);
}
function Gm(n) {
  return typeof n == "number" ? jD : typeof n == "string" ? ac(n) ? Gu : Se.test(n) ? Rb : BD : Array.isArray(n) ? lx : typeof n == "object" ? Se.test(n) ? Rb : VD : Gu;
}
function lx(n, i) {
  const r = [...n], o = r.length, u = n.map((f, d) => Gm(f)(f, i[d]));
  return (f) => {
    for (let d = 0; d < o; d++)
      r[d] = u[d](f);
    return r;
  };
}
function VD(n, i) {
  const r = { ...n, ...i }, o = {};
  for (const u in r)
    n[u] !== void 0 && i[u] !== void 0 && (o[u] = Gm(n[u])(n[u], i[u]));
  return (u) => {
    for (const f in o)
      r[f] = o[f](u);
    return r;
  };
}
function LD(n, i) {
  const r = [], o = { color: 0, var: 0, number: 0 };
  for (let u = 0; u < i.values.length; u++) {
    const f = i.types[u], d = n.indexes[f][o[f]], h = n.values[d] ?? 0;
    r[u] = h, o[f]++;
  }
  return r;
}
const BD = (n, i) => {
  const r = Ao(n), o = Ao(i);
  return r.indexes.var.length === o.indexes.var.length && r.indexes.color.length === o.indexes.color.length && r.indexes.number.length >= o.indexes.number.length ? Gh.has(n) && !o.values.length || Gh.has(i) && !r.values.length ? zD(n, i) : os(lx(LD(r, o), o.values), Pm(o)) : Gu(n, i);
}, Mb = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function UD(n, i) {
  const r = Mb.exec(n);
  if (!r)
    return;
  const o = Mb.exec(i);
  if (!o || r[2] !== o[2])
    return;
  const u = r[2], f = parseFloat(r[1]), d = parseFloat(o[1]);
  return (h) => ts(Xt(f, d, h)) + u;
}
function qm(n, i, r) {
  if (typeof n == "number" && typeof i == "number" && typeof r == "number")
    return Xt(n, i, r);
  if (typeof n == "string" && typeof i == "string") {
    const u = UD(n, i);
    if (u)
      return u;
  }
  return Gm(n)(n, i);
}
const hu = [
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
function kD(n) {
  let i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), o = !1, u = !1, f;
  const d = /* @__PURE__ */ new Set();
  let h = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function y(v) {
    d.has(v) && (r.add(v), n()), (f = v)(h);
  }
  const g = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (v, m = !1, b = !1) => {
      const T = b && o, w = T ? i : r;
      return m && d.add(v), T && v !== f && w.delete(v), w.add(v), v;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (v) => {
      r.delete(v), d.delete(v);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (v) => {
      if (h = v, o) {
        u = !0;
        return;
      }
      o = !0;
      const m = i;
      i = r, r = m, i.forEach(y), i.clear(), f = void 0, o = !1, u && (u = !1, g.process(v));
    }
  };
  return g;
}
const HD = 40;
function ux(n, i, r = {
  delta: 0,
  timestamp: 0,
  isProcessing: !1
}) {
  let o = !1, u = !0;
  const f = () => o = !0, d = hu.reduce((z, H) => (z[H] = kD(f), z), {}), { setup: h, read: y, resolveKeyframes: g, preUpdate: v, update: m, preRender: b, render: T, postRender: w } = d, A = () => {
    const z = jn.useManualTiming, H = z ? r.timestamp : performance.now();
    o = !1, z || (r.delta = u ? 1e3 / 60 : Math.max(Math.min(H - r.timestamp, HD), 1)), r.timestamp = H, r.isProcessing = !0, h.process(r), y.process(r), g.process(r), v.process(r), m.process(r), b.process(r), T.process(r), w.process(r), r.isProcessing = !1, o && i && (u = !1, n(A));
  }, C = () => {
    o = !0, u = !0, r.isProcessing || n(A);
  };
  return { schedule: hu.reduce((z, H) => {
    const I = d[H];
    return z[H] = (K, N = !1, j = !1) => (o || C(), I.schedule(K, N, j)), z;
  }, {}), cancel: (z) => {
    for (let H = 0; H < hu.length; H++)
      d[hu[H]].cancel(z);
  }, state: r, steps: d };
}
const { schedule: Lt, cancel: ei, steps: ph } = /* @__PURE__ */ ux(typeof requestAnimationFrame < "u" ? requestAnimationFrame : zn, !0, be), cx = (n) => {
  const i = ({ timestamp: r }) => n(r);
  return {
    start: (r = !0) => Lt.update(i, r),
    stop: () => ei(i),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => be.isProcessing ? be.timestamp : $t.now()
  };
}, fx = (n, i, r = 10) => {
  let o = "";
  const u = Math.max(Math.round(i / r), 2);
  for (let f = 0; f < u; f++)
    o += Math.round(n(f / (u - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${o.substring(0, o.length - 2)})`;
}, Ym = 2e4;
function Im(n, i = 50, r = Ym, o) {
  let u = 0, f = n.next(u);
  for (; !f.done && u < r; )
    u += i, f = n.next(u);
  return u >= r ? 1 / 0 : u;
}
function dx(n, i = 100, r) {
  const { keyframes: o, velocity: u } = n, f = o && o[o.length - 1] - o[0], d = r({
    ...n,
    velocity: u && f ? u * i / f : u,
    keyframes: [0, i]
  }), h = Math.min(Im(d), Ym);
  return {
    type: "keyframes",
    ease: (y) => d.next(h * y).value / i,
    duration: /* @__PURE__ */ ln(h)
  };
}
const Ob = 100, _b = 10, PD = 1, GD = 800, hx = 0.3, qD = 0.3, YD = 0.01, ID = 2, XD = 5e-3, KD = 0.5, FD = 0.01, ZD = 10, Nb = 0.05, mx = (n) => n < 0 ? 1 / Math.max(1 + n, Nb) : Math.max(1 - n, Nb);
function px(n, i) {
  if (!(n > 1))
    return 1;
  const r = Math.sqrt(n * n - 1), o = n - r, u = n + r, f = 2 * r * Math.exp(-i) * (1 + i);
  return gx((d) => u * Math.exp(-o * d) - o * Math.exp(-u * d) - f, (d) => Math.exp(-u * d) - Math.exp(-o * d), i) / i;
}
function qh(n, i) {
  return n * Math.sqrt(1 - i * i);
}
const QD = 12;
function gx(n, i, r) {
  let o = r;
  for (let u = 1; u < QD; u++)
    o = o - n(o) / i(o);
  return o;
}
const gh = 1e-3;
function JD({ duration: n = GD, bounce: i = hx }) {
  let r, o;
  const u = mx(i);
  n = ii(FD, ZD, /* @__PURE__ */ ln(n)), u < 1 ? (r = (g) => {
    const v = g * u, m = v * n, b = qh(g, u), T = Math.exp(-m);
    return gh - v / b * T;
  }, o = (g) => {
    const m = g * u * n, b = u * u * g * g * n, T = Math.exp(-m), w = qh(g * g, u);
    return (-r(g) + gh > 0 ? -1 : 1) * -b * T / w;
  }) : (r = (g) => {
    const v = Math.exp(-g * n), m = g * n + 1;
    return -gh + v * m;
  }, o = (g) => {
    const v = Math.exp(-g * n), m = -g * (n * n);
    return v * m;
  });
  const f = 5 / n, d = gx(r, o, f), h = d * px(u, d * n), y = h * h;
  return {
    stiffness: y,
    damping: u * 2 * Math.sqrt(y),
    duration: /* @__PURE__ */ He(n)
  };
}
const Yh = (n, i) => (i ? n >= 0 : n > 0) && n < 1 / 0;
function yh(n, i) {
  if (Yh(n, i))
    return n;
}
function $D(n) {
  const i = yh(n.stiffness), r = yh(n.damping, !0), o = yh(n.mass), u = {
    ...n,
    stiffness: i ?? Ob,
    damping: r ?? _b,
    mass: o ?? PD,
    isResolvedFromDuration: !1,
    // stiffness/damping/mass overrides duration/bounce
    isTimeDefined: (i ?? r ?? o) === void 0 && (n.duration !== void 0 || n.bounce !== void 0)
  };
  if (u.isTimeDefined) {
    if (n.visualDuration) {
      const f = mx(n.bounce || 0), d = 2 * Math.PI / (n.visualDuration * 1.2) * px(f, 2 * Math.PI / 1.2);
      u.stiffness = d * d, u.damping = 2 * f * Math.sqrt(u.stiffness);
    } else
      Object.assign(u, JD(u)), u.isResolvedFromDuration = !0;
    (!Yh(u.stiffness) || !Yh(u.damping, !0)) && (u.stiffness = Ob, u.damping = _b);
  }
  return u;
}
function zb(n = qD, i = hx) {
  const r = typeof n != "object" ? {
    visualDuration: n,
    keyframes: [0, 1],
    bounce: i
  } : n, o = r.keyframes[0], u = r.keyframes[r.keyframes.length - 1], f = { done: !1, value: o }, { stiffness: d, damping: h, mass: y, duration: g, isResolvedFromDuration: v, isTimeDefined: m } = $D({ ...r }), b = (N) => m ? 0 : -/* @__PURE__ */ ln(N), T = h / (2 * Math.sqrt(d * y)), w = /* @__PURE__ */ ln(Math.sqrt(d / y)), A = T * w, C = {
    target: u,
    delta: u - o,
    velocity: b(r.velocity || 0) || 0,
    restSpeed: 0,
    restDelta: 0
  }, O = () => {
    const N = Math.abs(C.delta) < 5;
    C.restSpeed = r.restSpeed || (N ? YD : ID), C.restDelta = r.restDelta || (N ? XD : KD);
  };
  O();
  let M, z, H;
  if (T < 1) {
    const N = qh(w, T), j = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    H = () => {
      j.A = (C.velocity + A * C.delta) / N, j.sinC = A * j.A + C.delta * N, j.cosC = A * C.delta - j.A * N;
    };
    const Q = (nt) => {
      nt !== j.t && (j.t = nt, j.env = Math.exp(-A * nt), j.sin = Math.sin(N * nt), j.cos = Math.cos(N * nt));
    };
    M = (nt) => (Q(nt), C.target - j.env * (j.A * j.sin + C.delta * j.cos)), z = (nt) => (Q(nt), j.env * (j.sinC * j.sin + j.cosC * j.cos));
  } else if (T === 1) {
    M = (j) => C.target - Math.exp(-w * j) * (C.delta + (C.velocity + w * C.delta) * j);
    const N = { C: 0 };
    H = () => {
      N.C = C.velocity + w * C.delta;
    }, z = (j) => Math.exp(-w * j) * (w * N.C * j - C.velocity);
  } else {
    const N = w * Math.sqrt(T * T - 1), j = A - N, Q = A + N, nt = N < 1 || m ? 1 / 0 : 300 / N, ot = (vt, At) => Math.exp(At > nt ? (A - vt) * nt - A * At : -vt * At), it = { S: 0, F: 0 };
    H = () => {
      const vt = (C.velocity + A * C.delta) / N;
      it.S = (C.delta + vt) / 2, it.F = (C.delta - vt) / 2;
    }, M = (vt) => C.target - it.S * ot(j, vt) - it.F * ot(Q, vt), z = (vt) => j * it.S * ot(j, vt) + Q * it.F * ot(Q, vt);
  }
  H();
  const I = v && g || null, K = {
    calculatedDuration: I,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (N, j) => {
      C.target = N[N.length - 1], C.delta = C.target - N[0], C.velocity = b(j), r.restSpeed && r.restDelta || O(), K.calculatedDuration = I, f.done = !1, H();
    },
    velocity: (N) => /* @__PURE__ */ He(z(N)),
    next: (N) => {
      const j = M(N);
      if (v)
        f.done = N >= g;
      else {
        const Q = /* @__PURE__ */ He(z(N));
        f.done = Math.abs(Q) <= C.restSpeed && Math.abs(C.target - j) <= C.restDelta;
      }
      return f.value = f.done ? C.target : j, f;
    },
    toString: () => {
      const N = Math.min(Im(K), Ym), j = fx((Q) => K.next(N * Q).value, N, 30);
      return N + "ms " + j;
    },
    toTransition: () => {
    }
  };
  return K;
}
const rc = /* @__PURE__ */ Object.assign(zb, {
  applyToOptions: (n) => {
    const i = dx(n, 100, zb);
    return n.ease = i.ease, n.duration = /* @__PURE__ */ He(i.duration), n.type = "keyframes", n;
  }
});
function qu({ keyframes: n, velocity: i = 0, power: r = 0.8, timeConstant: o = 325, bounceDamping: u = 10, bounceStiffness: f = 500, modifyTarget: d, min: h, max: y, restDelta: g = 0.5, restSpeed: v }) {
  const m = n[0], b = {
    done: !1,
    value: m
  }, T = (N) => N < h || N > y, w = (N) => h === void 0 ? y : y === void 0 || Math.abs(h - N) < Math.abs(y - N) ? h : y;
  let A = r * i;
  const C = m + A, O = d ? d(C) : C;
  O !== C && (A = O - m);
  const M = (N) => -A * Math.exp(-N / o), z = (N) => {
    const j = M(N);
    b.done = Math.abs(j) <= g, b.value = b.done ? O : N ? O + j : m;
  };
  let H, I;
  const K = (N) => {
    T(b.value) && (H = N, I = rc({
      keyframes: [b.value, w(b.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -M(N) / o * 1e3,
      damping: u,
      stiffness: f,
      restDelta: g,
      restSpeed: v
    }));
  };
  return K(0), {
    calculatedDuration: null,
    next: (N) => {
      let j = !1;
      return !I && H === void 0 && (j = !0, z(N), K(N)), H !== void 0 && N >= H ? I.next(N - H) : (!j && z(N), b);
    }
  };
}
function WD(n, i, r) {
  const o = [], u = jn.mix || qm, f = n.length - 1;
  for (let d = 0; d < f; d++) {
    let h = r?.(n[d], n[d + 1]) || u(n[d], n[d + 1]);
    if (i) {
      const y = Array.isArray(i) ? i[d] || zn : i;
      h = os(y, h);
    }
    o.push(h);
  }
  return o;
}
function tR(n, i, { clamp: r = !0, ease: o, mixer: u } = {}) {
  const f = n.length;
  if (f === 1)
    return () => i[0];
  if (f === 2 && i[0] === i[1])
    return () => i[1];
  const d = n[0] === n[1];
  n[0] > n[f - 1] && (n = [...n].reverse(), i = [...i].reverse());
  const h = WD(i, o, u), y = h.length, g = (v) => {
    if (d && v < n[0])
      return i[0];
    let m = 0;
    if (y > 1)
      for (; m < n.length - 2 && !(v < n[m + 1]); m++)
        ;
    const b = /* @__PURE__ */ ra(n[m], n[m + 1], v);
    return h[m](b);
  };
  return r ? (v) => g(ii(n[0], n[f - 1], v)) : g;
}
function yx(n, i) {
  const r = n[n.length - 1];
  for (let o = 1; o <= i; o++) {
    const u = /* @__PURE__ */ ra(0, i, o);
    n.push(Xt(r, 1, u));
  }
}
function sc(n) {
  const i = [0];
  return yx(i, n.length - 1), i;
}
function eR(n, i) {
  return n.map((r) => r * i);
}
function nR(n, i) {
  return n.map(() => i || Bm).splice(0, n.length - 1);
}
function aa({ duration: n = 300, keyframes: i, times: r, ease: o = "easeInOut", mixer: u }) {
  const f = typeof i[0] == "number" ? void 0 : u, d = /* @__PURE__ */ WS(o) ? o.map(Ab) : Ab(o) || Bm, h = {
    done: !1,
    value: i[0]
  };
  if (!f && i.length === 2 && !Array.isArray(d) && (!r || r.length !== 2 || r[0] === 0 && r[1] === 1)) {
    const [v, m] = i, b = v === m ? void 0 : (jn.mix || qm)(v, m);
    return {
      calculatedDuration: n,
      next: (T) => (h.value = b ? b(d(n > 0 ? ii(0, 1, T / n) : 1)) : m, h.done = T >= n, h)
    };
  }
  const y = eR(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    r && r.length === i.length ? r : sc(i),
    n
  ), g = tR(y, i, {
    ease: Array.isArray(d) ? d : nR(i, d),
    mixer: f
  });
  return {
    calculatedDuration: n,
    next: (v) => (h.value = g(v), h.done = v >= n, h)
  };
}
const iR = 5;
function aR(n, i, r) {
  const o = Math.max(i - iR, 0);
  return /* @__PURE__ */ XS(r - n(o), i - o);
}
function vx(n, i, r = 0) {
  return i <= 0 ? r : n.velocity ? n.velocity(i) : aR((o) => n.next(o).value, i, n.next(i).value);
}
const rR = (n) => n !== null;
function Co(n, { repeat: i, repeatType: r = "loop" }, o, u = 1) {
  const f = n.filter(rR), h = u < 0 || i && r !== "loop" && i % 2 === 1 ? 0 : f.length - 1;
  return !h || o === void 0 ? f[h] : o;
}
const sR = {
  decay: qu,
  inertia: qu,
  tween: aa,
  keyframes: aa,
  spring: rc
};
function bx(n) {
  typeof n.type == "string" && (n.type = sR[n.type]);
}
const oR = 40, Xm = (n, i) => i - n > oR && !jn.useManualTiming ? i : n;
function Sx(n, i) {
  return {
    kind: n,
    animation: i,
    timestamp: $t.now(),
    frameTimestamp: be.timestamp,
    frameIsProcessing: be.isProcessing
  };
}
function xx(n, i, r) {
  const o = globalThis.__MOTION_INSPECT__;
  if (o)
    try {
      o({
        ...Sx("animation-start", n),
        options: r ? { ...i, ...r } : i
      });
    } catch {
    }
}
function lR(n, i) {
  const r = globalThis.__MOTION_INSPECT__;
  if (r)
    try {
      r({
        ...Sx("layout-animation-start", n),
        node: i
      });
    } catch {
    }
}
class oc {
  constructor() {
    this.isResolved = !1;
  }
  get finished() {
    return this._finished || (this._finished = this.isResolved ? Promise.resolve() : new Promise((i) => {
      this._resolve = i;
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
  then(i, r) {
    return this.finished.then(i, r);
  }
}
const uR = (n) => n / 100, Ih = (n) => Math.round(n * 1e4) / 1e4;
class wo extends oc {
  constructor(i) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: r } = this.options;
      r && r.updatedAt !== $t.now() && this.tick($t.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = i, this.initAnimation(), this.play(), i.autoplay === !1 && this.pause(), xx(this, this.options);
  }
  initAnimation() {
    const { options: i } = this;
    bx(i);
    const { type: r = aa, repeat: o = 0, repeatDelay: u = 0, repeatType: f, velocity: d = 0 } = i;
    let { keyframes: h } = i;
    const y = r || aa;
    this.mixKeyframes = void 0, y !== aa && typeof h[0] != "number" && (this.mixKeyframes = os(uR, i.mixer?.(h[0], h[1]) || qm(h[0], h[1])), h = [0, 100]);
    const g = y(h === i.keyframes ? i : { ...i, keyframes: h });
    f === "mirror" && (this.mirroredGenerator = y({
      ...i,
      keyframes: [...h].reverse(),
      velocity: -d
    })), g.calculatedDuration === null && (g.calculatedDuration = Im(g));
    const { calculatedDuration: v } = g;
    this.calculatedDuration = v, this.resolvedDuration = v + u, this.totalDuration = this.resolvedDuration * (o + 1) - u, this.generator = g;
  }
  updateTime(i) {
    this.currentTime = this.holdTime ?? Math.round(i - this.startTime) * this.playbackSpeed;
  }
  tick(i, r = !1) {
    const { generator: o, totalDuration: u, calculatedDuration: f } = this;
    if (this.startTime === null)
      return o.next(0);
    const { delay: d = 0, keyframes: h, type: y, onUpdate: g, finalKeyframe: v } = this.options;
    this.startTime === this.pendingStartTime && (this.startTime = Xm(this.startTime, i)), this.pendingStartTime = void 0, this.speed > 0 ? this.startTime = Math.min(this.startTime, i) : this.speed < 0 && (this.startTime = Math.min(i - u / this.speed, this.startTime)), r ? this.currentTime = i : this.updateTime(i);
    const m = this.currentTime - d * (this.playbackSpeed >= 0 ? 1 : -1), b = this.playbackSpeed >= 0 ? m < 0 : m > u;
    this.currentTime = Math.max(m, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = u);
    const T = this.generate(this.currentTime, b);
    let { done: w } = T;
    b || (w = this.playbackSpeed >= 0 ? f < 1 / 0 ? this.currentTime >= u : w : this.currentTime <= 0);
    const A = this.holdTime === null && (this.state === "finished" || this.state === "running" && w);
    return A && y !== qu && (T.value = Co(h, this.options, v, this.speed)), g && g(T.value), A && this.finish(), T;
  }
  /**
   * This animation's time, including delay, at a timestamp.
   */
  at(i) {
    return this.holdTime ?? Ih((i - this.startTime) * this.playbackSpeed);
  }
  /**
   * The value at a timestamp, without changing this animation's state.
   * If resolved, it ends at the last resolved keyframe, which is in the
   * same unit as the others, rather than at finalKeyframe.
   */
  sampleAt(i, r) {
    const { options: o, totalDuration: u } = this, f = this.at(i) - (o.delay || 0);
    return f >= u && o.type !== qu ? Co(o.keyframes, o, r ? void 0 : o.finalKeyframe) : this.generate(Math.max(f, 0), f < 0).value;
  }
  /**
   * The generator's state `currentTime` ms after the delay, without
   * changing the animation's own state.
   */
  generate(i, r) {
    const { generator: o, totalDuration: u, mixKeyframes: f, mirroredGenerator: d, resolvedDuration: h } = this, { keyframes: y, repeat: g, repeatType: v, repeatDelay: m } = this.options;
    let b = i, T = o;
    if (g) {
      const A = Math.min(i, u) / h;
      let C = Math.floor(A), O = A % 1;
      !O && A >= 1 && (O = 1), O === 1 && C--, C = Math.min(C, g + 1), !!(C % 2) && (v === "reverse" ? (O = 1 - O, m && (O -= m / h)) : v === "mirror" && (T = d)), b = ii(0, 1, O) * h;
    }
    let w;
    return r ? (this.delayState.value = y[0], w = this.delayState) : w = T.next(b), f && !r && (w.value = f(w.value)), w;
  }
  get duration() {
    return /* @__PURE__ */ ln(this.calculatedDuration);
  }
  get iterationDuration() {
    return this.duration + /* @__PURE__ */ ln(this.options.delay ?? 0);
  }
  get time() {
    return /* @__PURE__ */ ln(this.currentTime);
  }
  set time(i) {
    i = /* @__PURE__ */ He(i), this.currentTime = i, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = i : this.driver && (this.startTime = this.driver.now() - i / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = i, this.tick(i));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return vx(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(i) {
    const r = this.playbackSpeed !== i;
    r && this.driver && this.updateTime($t.now()), this.playbackSpeed = i, r && this.driver && (this.time = /* @__PURE__ */ ln(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: i = cx, startTime: r } = this.options;
    this.driver || (this.driver = i((u) => this.tick(u))), this.options.onPlay?.();
    const o = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = o) : this.holdTime !== null ? this.startTime = o - this.holdTime / (this.playbackSpeed || 1) : this.startTime || (this.startTime = r ?? (this.pendingStartTime = o)), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime($t.now()), this.holdTime = this.currentTime;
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
  sample(i) {
    return this.startTime = 0, this.tick(i, !0);
  }
  attachTimeline(i) {
    return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver?.stop(), i.observe(this);
  }
}
const cR = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function fR(n) {
  const [i, r] = n.slice(0, -1).split("(");
  if (i === "drop-shadow")
    return n;
  const [o] = r.match(km) || [];
  if (!o)
    return n;
  const u = r.replace(o, "");
  let f = cR.has(i) ? 1 : 0;
  return o !== r && (f *= 100), i + "(" + f + u + ")";
}
const dR = /\b([a-z-]*)\(.*?\)/gu, Xh = {
  ...xn,
  getAnimatableNone: (n) => {
    const i = n.match(dR);
    return i ? i.map(fR).join(" ") : n;
  }
}, Kh = {
  ...xn,
  getAnimatableNone: (n) => {
    const i = xn.parse(n);
    return xn.createTransformer(n)(i.map((o) => typeof o == "number" ? 0 : typeof o == "object" ? { ...o, alpha: 1 } : o));
  }
}, jb = {
  ...fs,
  transform: Math.round
}, Tx = {
  rotate: Si,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Si,
  rotateX: Si,
  rotateY: Si,
  rotateZ: Si,
  scale: fu,
  scaleX: fu,
  scaleY: fu,
  scaleZ: fu,
  skew: Si,
  skewX: Si,
  skewY: Si,
  distance: mt,
  translateX: mt,
  translateY: mt,
  translateZ: mt,
  x: mt,
  y: mt,
  z: mt,
  perspective: mt,
  transformPerspective: mt,
  opacity: Eo,
  originX: Cb,
  originY: Cb,
  originZ: mt
}, Ei = {
  // Border props
  borderWidth: mt,
  borderTopWidth: mt,
  borderRightWidth: mt,
  borderBottomWidth: mt,
  borderLeftWidth: mt,
  borderRadius: mt,
  borderTopLeftRadius: mt,
  borderTopRightRadius: mt,
  borderBottomRightRadius: mt,
  borderBottomLeftRadius: mt,
  // Positioning props
  width: mt,
  maxWidth: mt,
  height: mt,
  maxHeight: mt,
  top: mt,
  right: mt,
  bottom: mt,
  left: mt,
  inset: mt,
  insetBlock: mt,
  insetBlockStart: mt,
  insetBlockEnd: mt,
  insetInline: mt,
  insetInlineStart: mt,
  insetInlineEnd: mt,
  // Spacing props
  padding: mt,
  paddingTop: mt,
  paddingRight: mt,
  paddingBottom: mt,
  paddingLeft: mt,
  paddingBlock: mt,
  paddingBlockStart: mt,
  paddingBlockEnd: mt,
  paddingInline: mt,
  paddingInlineStart: mt,
  paddingInlineEnd: mt,
  margin: mt,
  marginTop: mt,
  marginRight: mt,
  marginBottom: mt,
  marginLeft: mt,
  marginBlock: mt,
  marginBlockStart: mt,
  marginBlockEnd: mt,
  marginInline: mt,
  marginInlineStart: mt,
  marginInlineEnd: mt,
  // Typography
  fontSize: mt,
  // Misc
  backgroundPositionX: mt,
  backgroundPositionY: mt,
  ...Tx,
  zIndex: jb,
  // SVG
  fillOpacity: Eo,
  strokeOpacity: Eo,
  numOctaves: jb
}, hR = {
  ...Ei,
  // Color props
  color: Se,
  backgroundColor: Se,
  outlineColor: Se,
  fill: Se,
  stroke: Se,
  // Border props
  borderColor: Se,
  borderTopColor: Se,
  borderRightColor: Se,
  borderBottomColor: Se,
  borderLeftColor: Se,
  filter: Xh,
  WebkitFilter: Xh,
  mask: Kh,
  WebkitMask: Kh
}, Ex = (n) => hR[n], mR = /* @__PURE__ */ new Set([Xh, Kh]);
function Km(n, i) {
  let r = Ex(n);
  return mR.has(r) || (r = xn), r.getAnimatableNone ? r.getAnimatableNone(i) : void 0;
}
function Ax(n) {
  for (let i = 1; i < n.length; i++)
    n[i] ?? (n[i] = n[i - 1]);
}
const Ba = (n) => n * 180 / Math.PI, Fh = (n) => {
  const i = Ba(Math.atan2(n[1], n[0]));
  return Zh(i);
}, pR = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scaleZ: () => 1,
  scale: (n) => (Math.abs(n[0]) + Math.abs(n[3])) / 2,
  rotate: Fh,
  rotateZ: Fh,
  skewX: (n) => Ba(Math.atan(n[1])),
  skewY: (n) => Ba(Math.atan(n[2])),
  skew: (n) => (Math.abs(n[1]) + Math.abs(n[2])) / 2
}, Zh = (n) => (n = n % 360, n < 0 && (n += 360), n), Vb = Fh, Lb = (n) => Math.hypot(n[0], n[1]), Bb = (n) => Math.hypot(n[4], n[5]), gR = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Lb,
  scaleY: Bb,
  scaleZ: (n) => Math.hypot(n[8], n[9], n[10]),
  scale: (n) => (Lb(n) + Bb(n)) / 2,
  rotateX: (n) => Zh(Ba(Math.atan2(n[6], n[5]))),
  rotateY: (n) => Zh(Ba(Math.atan2(-n[2], n[0]))),
  rotateZ: Vb,
  rotate: Vb,
  skewX: (n) => Ba(Math.atan(n[4])),
  skewY: (n) => Ba(Math.atan(n[1])),
  skew: (n) => (Math.abs(n[1]) + Math.abs(n[4])) / 2
};
function Do(n) {
  return n.includes("scale") ? 1 : 0;
}
function Fm(n, i) {
  if (!n || n === "none")
    return Do(i);
  const r = n.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);
  if (!r)
    return Do(i);
  const o = (r[1] ? gR : pR)[i], u = r[2].split(",").map((f) => parseFloat(f));
  return typeof o == "function" ? o(u) : u[o];
}
const Cx = (n, i) => {
  const { transform: r = "none" } = getComputedStyle(n);
  return Fm(r, i);
}, Vn = [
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
], un = /* @__PURE__ */ new Set([...Vn, "pathRotation"]), Ub = (n) => n === fs || n === mt, yR = /* @__PURE__ */ new Set(["x", "y", "z"]), vR = /* @__PURE__ */ Vn.filter((n) => !yR.has(n));
function bR(n) {
  const i = [];
  return vR.forEach((r) => {
    const o = n.getValue(r);
    if (o !== void 0) {
      const u = o.get(), f = r.startsWith("scale") ? 1 : 0;
      if (u === f)
        return;
      i.push([r, u]), o.set(f);
    }
  }), i;
}
const SR = /* @__PURE__ */ new Set(["bottom", "right"]);
function kb(n, i, r, o, u, f) {
  const d = parseFloat(n);
  if (!isNaN(d))
    return d;
  const { min: h, max: y } = i()[r], g = y - h;
  return f === "border-box" ? g : g - parseFloat(o) - parseFloat(u);
}
const Hb = ({ transform: n }) => Fm(n, "x"), Pb = ({ transform: n }) => Fm(n, "y"), vh = {
  // Dimensions
  width: ({ width: n, paddingLeft: i = "0", paddingRight: r = "0", boxSizing: o }, u) => kb(n, u, "x", i, r, o),
  height: ({ height: n, paddingTop: i = "0", paddingBottom: r = "0", boxSizing: o }, u) => kb(n, u, "y", i, r, o),
  top: ({ top: n }) => parseFloat(n),
  left: ({ left: n }) => parseFloat(n),
  bottom: ({ top: n }, i) => {
    const { y: r } = i();
    return parseFloat(n) + (r.max - r.min);
  },
  right: ({ left: n }, i) => {
    const { x: r } = i();
    return parseFloat(n) + (r.max - r.min);
  },
  // Transform, including translate longform names
  x: Hb,
  y: Pb,
  translateX: Hb,
  translateY: Pb
}, Ua = /* @__PURE__ */ new Set();
let Qh = !1, Jh = !1, $h = !1;
function wx() {
  if (Jh) {
    const n = [], i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
    Ua.forEach((u) => {
      u.needsMeasurement && (n.push(u), i.add(u.element), SR.has(u.name) && r.add(u.element));
    });
    const o = /* @__PURE__ */ new Map();
    r.forEach((u) => {
      const f = bR(u);
      f.length && (o.set(u, f), u.render());
    }), n.forEach((u) => u.measureInitialState()), i.forEach((u) => {
      u.render();
      const f = o.get(u);
      f && f.forEach(([d, h]) => {
        u.getValue(d)?.set(h);
      });
    }), n.forEach((u) => u.measureEndState()), n.forEach((u) => {
      u.suspendedScrollY !== void 0 && window.scrollTo(0, u.suspendedScrollY);
    });
  }
  Jh = !1, Qh = !1, Ua.forEach((n) => n.complete($h)), Ua.clear();
}
function Dx() {
  Ua.forEach((n) => {
    n.readKeyframes(), n.needsMeasurement && (Jh = !0);
  });
}
function xR() {
  $h = !0, Dx(), wx(), $h = !1;
}
function TR(n, i, r) {
  if (typeof n == "string") {
    if (_m(n) || zm(n))
      return parseFloat(n);
    if (!xn.test(n) && xn.test(r))
      return Km(i, r);
  }
  return n ?? void 0;
}
class Zm {
  constructor(i, r, o, u, f, d = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...i], this.onComplete = r, this.name = o, this.motionValue = u, this.element = f, this.isAsync = d;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Ua.add(this), Qh || (Qh = !0, Lt.read(Dx), Lt.resolveKeyframes(wx))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, name: r, element: o, motionValue: u } = this;
    if (i[0] === null) {
      const f = u?.get(), d = i[i.length - 1];
      if (f !== void 0)
        i[0] = f;
      else if (o && r) {
        const h = TR(o.readValue(r, d), r, d);
        h !== void 0 && (i[0] = h);
      }
      i[0] === void 0 && (i[0] = d), u && f === void 0 && u.set(i[0]);
    }
    Ax(i);
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete(i = !1) {
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, i), Ua.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Ua.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ds = (n) => n.startsWith("--");
function Rx(n, i, r) {
  ds(i) ? n.style.setProperty(i, r) : n.style[i] = r;
}
const ER = {};
function Mx(n, i) {
  const r = /* @__PURE__ */ aD(n);
  return () => ER[i] ?? r();
}
const AR = /* @__PURE__ */ Mx(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Qm = /* @__PURE__ */ Mx(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Zr = ([n, i, r, o]) => `cubic-bezier(${n}, ${i}, ${r}, ${o})`, Wh = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Zr([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Zr([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Zr([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Zr([0.33, 1.53, 0.69, 0.99])
};
function Ox(n, i) {
  if (n)
    return typeof n == "function" ? Qm() ? fx(n, i) : "ease-out" : /* @__PURE__ */ Um(n) ? Zr(n) : Array.isArray(n) ? n.map((r) => Ox(r, i) || Wh.easeOut) : Wh[n];
}
function CR(n, i, r, { delay: o = 0, duration: u = 300, repeat: f = 0, repeatType: d = "loop", ease: h = "easeOut", times: y } = {}, g = void 0) {
  const v = {
    [i]: r
  };
  y && (v.offset = y);
  const m = Ox(h, u);
  Array.isArray(m) && (v.easing = m);
  const b = {
    delay: o,
    duration: u,
    easing: Array.isArray(m) ? "linear" : m,
    fill: "both",
    iterations: f + 1,
    direction: d === "reverse" ? "alternate" : "normal"
  };
  return g && (b.pseudoElement = g), n.animate(v, b);
}
function Jm(n) {
  return typeof n == "function" && "applyToOptions" in n;
}
function wR({ type: n, ...i }) {
  return Jm(n) && Qm() ? n.applyToOptions(i) : (i.duration ?? (i.duration = 300), i.ease ?? (i.ease = "easeOut"), i);
}
class $m extends oc {
  constructor(i) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !i)
      return;
    const { element: r, name: o, keyframes: u, pseudoElement: f, allowFlatten: d = !1, finalKeyframe: h, onComplete: y } = i;
    this.isPseudoElement = !!f, this.allowFlatten = d, this.options = i;
    const g = wR(i);
    this.animation = CR(r, o, u, g, f), g.autoplay === !1 && this.animation.pause(), this.animation.onfinish = this.onFinish = () => {
      if (this.animation.onfinish = null, this.finishedTime = this.time, !f) {
        const v = Co(u, this.options, h, this.speed);
        this.updateMotionValue?.(v), Rx(r, o, v), this.animation.cancel();
      }
      y?.(), this.notifyFinished();
    }, xx(this, i, g);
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
    const i = this.options?.element;
    !this.isPseudoElement && i?.isConnected && this.animation.commitStyles?.();
  }
  get duration() {
    const i = this.animation.effect?.getComputedTiming?.().duration || 0;
    return /* @__PURE__ */ ln(Number(i));
  }
  get iterationDuration() {
    const { delay: i = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ln(i);
  }
  get time() {
    return /* @__PURE__ */ ln(Number(this.animation.currentTime) || 0);
  }
  set time(i) {
    const r = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ He(i), r && this.animation.pause();
  }
  /**
   * The playback speed of the animation.
   * 1 = normal speed, 2 = double speed, 0.5 = half speed.
   */
  get speed() {
    return this.animation.playbackRate;
  }
  set speed(i) {
    i < 0 && (this.finishedTime = null), this.animation.playbackRate = i;
  }
  get state() {
    return this.finishedTime !== null ? "finished" : this.animation.playState;
  }
  get startTime() {
    return this.manualStartTime ?? Number(this.animation.startTime);
  }
  set startTime(i) {
    this.manualStartTime = this.animation.startTime = i;
  }
  /**
   * Attaches a timeline to the animation, for instance the `ScrollTimeline`.
   */
  attachTimeline({ timeline: i, onAttach: r, observe: o }) {
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = this.onFinish = null, i && AR() ? (this.animation.timeline = i, r?.(this.animation), zn) : o(this);
  }
}
const _x = {
  anticipate: QS,
  backInOut: ZS,
  circInOut: $S
};
function DR(n) {
  return n in _x;
}
function RR(n) {
  typeof n.ease == "string" && DR(n.ease) && (n.ease = _x[n.ease]);
}
const Yu = 10;
class MR extends $m {
  constructor(i) {
    RR(i), bx(i), super(i), i.startTime !== void 0 && i.autoplay !== !1 && (this.startTime = i.startTime), this.options = i;
  }
  /**
   * The animation's time now, in ms. Wall-clock rather than WAAPI's
   * currentTime while running, as under CPU load currentTime may not
   * reflect the actual elapsed time, causing incorrect sampling and
   * visual jumps.
   */
  elapsed() {
    return this.state === "running" ? ($t.now() - this.startTime) * this.speed : this.time * 1e3;
  }
  /**
   * The value at a time, from a renderless JS animation.
   */
  sample(i) {
    if (!this.sampler) {
      const { motionValue: r, onUpdate: o, onComplete: u, onPlay: f, onStop: d, element: h, ...y } = this.options;
      this.sampler = new wo({ ...y, autoplay: !1 }), this.sampler.stop();
    }
    return this.sampler.sample(Math.max(0, i)).value;
  }
  /**
   * The value now, as WAAPI doesn't set the motion value while it runs.
   */
  liveValue() {
    const { state: i } = this;
    if (i === "running" || i === "paused")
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
  updateMotionValue(i) {
    const { motionValue: r, element: o, name: u } = this.options;
    if (!r)
      return;
    if (i !== void 0) {
      r.set(i);
      return;
    }
    const { speed: f } = this, d = this.elapsed(), h = this.state === "running" && f ? ii(0, Yu, d) : 0, y = this.sample(d);
    o && u && Rx(o, u, y), r.setWithVelocity(this.sample(d - h * Math.sign(f)), y, h / Math.abs(f || 1));
  }
}
const Gb = (n, i) => i === "zIndex" ? !1 : !!(typeof n == "number" || Array.isArray(n) || typeof n == "string" && // It's animatable if we have a string
(xn.test(n) || n === "0") && // And it contains numbers and/or colors
!n.startsWith("url("));
function OR(n) {
  const i = n[0];
  if (n.length === 1)
    return !0;
  for (let r = 0; r < n.length; r++)
    if (n[r] !== i)
      return !0;
}
function _R(n, i, r, o) {
  const u = n[0];
  if (u === null)
    return !1;
  if (i === "display" || i === "visibility")
    return !0;
  const f = n[n.length - 1], d = Gb(u, i), h = Gb(f, i);
  return !d || !h ? !1 : OR(n) || (r === "spring" || Jm(r)) && o;
}
function tm(n) {
  n.duration = 0, n.type = "keyframes";
}
const em = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
]), NR = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function zR(n) {
  for (let i = 0; i < n.length; i++)
    if (typeof n[i] == "string" && NR.test(n[i]))
      return !0;
  return !1;
}
const Nx = ({ mixer: n, keyframes: i }) => n && typeof i[0] != "number" && i.some((r, o) => o && n(i[o - 1], r)), qb = /* @__PURE__ */ new Set([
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
]), zx = () => !jn.useManualTiming && Object.hasOwnProperty.call(Element.prototype, "animate");
function jR(n) {
  const { motionValue: i, name: r, repeatDelay: o, repeatType: u, damping: f, type: d, keyframes: h } = n;
  if (!r || !(em.has(r) || qb.has(r)))
    return !1;
  const y = i?.owner?.current;
  if (!(y instanceof HTMLElement) && !(y instanceof SVGElement))
    return !1;
  const { onUpdate: g, transformTemplate: v } = i.owner.getProps();
  return zx() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (em.has(r) || qb.has(r) && zR(h)) && (r !== "transform" || !v) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !g && !o && u !== "mirror" && f !== 0 && d !== "inertia" && !Nx(n);
}
const Pa = (n, i) => i && typeof n == "number" ? i.transform(n) : n, VR = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, LR = Vn.length, Yb = {}, Ro = (n, i, r = Pa(i, Tx[n])) => (Yb[n] || (Yb[n] = (VR[n] || n) + "(")) + r + ")", Iu = (n, i) => (typeof i == "number" ? i : parseFloat(i)) === (n.startsWith("scale") ? 1 : 0);
function BR(n, i, r) {
  let o = "";
  for (let f = 0; f < LR; f++) {
    const d = Vn[f], h = n[d];
    if (h === void 0)
      continue;
    const y = r && (i[d] = Pa(h, Ei[d]));
    Iu(d, h) || (o += Ro(d, h, y || void 0) + " ");
  }
  const u = n.pathRotation;
  return u && (o += Ro("rotate", u)), o = o.trim(), r ? r(i, o) : o || "none";
}
const Ga = /* @__PURE__ */ new WeakMap(), UR = 200, jx = 1e-3, kR = 0.1, HR = 1e-3, PR = 100, GR = (n) => /^(linear|ease(In|Out|InOut))$/.test(n), Ib = (n, i) => Math.abs(n - i) <= jx, bh = (n, i) => n - i, Xb = (n, i, r) => sc(Array(r + 1)).map((o) => Xt(n, i, o)), Cu = (n) => n.motionValue.owner, wu = (n) => Ga.get(n), Kb = ({ state: n }) => n === "idle" || n === "finished", Qr = (n, i) => n.latestValues ? n.latestValues[i] : n.getValue(i)?.get(), qR = ({ name: n, motionValue: i }) => n && Vn.includes(n) && i?.owner?.current instanceof HTMLElement && zx() && Qm();
function YR(n) {
  const i = Cu(n), { onUpdate: r, transformTemplate: o } = i.getProps();
  return (
    /**
     * A handoff from an optimised appear animation is already running
     * on its own WAAPI animation. onUpdate needs every value, every
     * frame.
     */
    !n.isHandoff && !r && !n.hasOnUpdate && /**
     * transformTemplate could output anything.
     */
    !o && n.type !== "inertia" && /**
     * A literal transform, or pathRotation, replaces or adds to the
     * transform we'd build. styleEffect builds its own as "none".
     */
    (Qr(i, "transform") || "none") === "none" && !Qr(i, "pathRotation") && /**
     * Layout animations write transform every frame.
     */
    !i.projection?.isProjecting() && /**
     * A mixer that blends these values makes them every frame. It's
     * asked last, as it's user code.
     */
    !Nx(n)
  );
}
class IR extends wo {
  constructor(i) {
    const r = Cu(i).current, { driver: o = cx } = i;
    let u;
    const f = YR(i);
    i.driver = (h) => {
      const y = o(h);
      return {
        js: y,
        now: y.now,
        start: (g = !0) => {
          const v = wu(r);
          !v || v.isJS ? y.start(g) : v.schedule(!1, !g);
        },
        stop: () => {
          y.stop();
          const g = wu(r);
          g && !g.isFinishing && g.release(u);
        }
      };
    }, super(i), u = this, this.canAccelerate = f;
    const { stop: d } = this;
    this.stop = () => {
      this.isAccelerated() && this.sync(), d();
    };
  }
  get group() {
    return wu(Cu(this.options).current);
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
    const { startTime: i, speed: r, totalDuration: o } = this, { delay: u = 0, repeatType: f } = this.options;
    return this.holdTime !== null ? [1 / 0, 0] : o === 1 / 0 ? [
      i + u / r,
      this.resolvedDuration * (f === "loop" ? 1 : 2) / r || 1
    ] : [i + (u + o) / r, 0];
  }
  /**
   * Whether this is running, or paused, on the compositor.
   */
  isAccelerated() {
    const { group: i, state: r } = this;
    return i?.tracks.has(this) && !i.isJS && this.canAccelerate && (r === "running" || r === "paused");
  }
  /**
   * The value now, while this runs on the compositor and so doesn't
   * set its motion value every frame.
   */
  liveValue() {
    return this.isAccelerated() ? this.sampleAt($t.now()) : void 0;
  }
  /**
   * If this is a two-keyframe tween whose easing WAAPI runs exactly,
   * when it starts and stops moving, and that easing.
   */
  tween() {
    const { keyframes: i, type: r, ease: o, times: u, repeat: f, delay: d = 0 } = this.options, h = /* @__PURE__ */ Um(o) ? Zr(o) : GR(o) && Wh[o];
    if (h && !f && !u && i.length === 2 && r === aa && this.holdTime === null) {
      const y = this.startTime + d / this.speed;
      return [y, y + this.resolvedDuration / this.speed, h];
    }
  }
  /**
   * The timestamps between two timestamps where this reaches a
   * keyframe or starts a repeat, where it can turn or jump.
   */
  boundaries(i, r) {
    const { startTime: o, speed: u, resolvedDuration: f, options: d } = this, { delay: h = 0, repeat: y = 0, repeatDelay: g = 0, repeatType: v, times: m, keyframes: b, type: T } = d, w = (T || aa) === aa ? m || sc(b) : [0, 1], A = o + h / u, C = [];
    if (this.holdTime !== null || !(f > 0))
      return C;
    for (let O = Math.max(0, Math.floor((i - A) * u / f)); O <= y; O++) {
      const M = A + O * f / u;
      if (M > r)
        break;
      for (const z of w) {
        const H = M + (O % 2 && v && v !== "loop" ? 1 - z : z) * (f - g) / u;
        H > i && H < r && C.push(H);
      }
    }
    return C;
  }
  /**
   * The value at a timestamp, as a number.
   */
  numberAt(i) {
    return parseFloat(this.sampleAt(i, !0));
  }
  /**
   * Write the current value, and velocity, to the motion value.
   */
  sync() {
    const i = $t.now();
    this.options.motionValue.setWithVelocity(this.sampleAt(i - Yu, !0), this.sampleAt(i, !0), Yu);
  }
  play() {
    this.isStopped || ((this.group || XR(Cu(this.options))).tracks.add(this), super.play());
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
    const { group: i } = this;
    i && !i.isJS && this.tick($t.now());
  }
  /**
   * Without a tick to rebase it, a held time still includes the delay,
   * so take it off here, as a JS animation does on its next tick.
   */
  get time() {
    return this.isAccelerated() ? /* @__PURE__ */ ln(ii(0, this.totalDuration, this.at($t.now()) - (this.options.delay || 0))) : super.time;
  }
  /**
   * A JS animation sets its motion value from a seek on its next tick.
   * This doesn't tick, so set it now, rather than leave it to be set
   * when this next stops.
   */
  set time(i) {
    super.time = i, this.isAccelerated() && this.sync();
  }
  /**
   * Scroll timelines set time every frame, so run these on the main
   * thread.
   */
  attachTimeline(i) {
    return this.canAccelerate = !1, this.group?.demote(!0), super.attachTimeline(i);
  }
}
function XR(n) {
  const i = n.current, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
  let u = {}, f = [], d = /* @__PURE__ */ new Map(), h = [], y = !1, g = !1, v = !1, m = !1, b = -1 / 0;
  const T = (U) => {
    for (const G of r)
      if (G.name === U)
        return !0;
  }, w = (U, G) => {
    const F = {};
    for (const Z of U === void 0 ? Vn : f) {
      const k = o.get(Z), tt = U === void 0 ? Qr(n, Z) : k ? k.sampleAt(G > U && !k.timing()[1] ? G : U) : u[Z];
      tt !== void 0 && (F[Z] = tt);
    }
    return F;
  }, A = (U, G) => {
    let F = "";
    for (const Z in U) {
      const k = U[Z];
      (!G || !Iu(Z, k)) && (F += Ro(Z, k) + " ");
    }
    return (G ? F.trim() : F) || "none";
  }, C = (U, G) => A(w(U, G)), O = (U = w()) => {
    i.style.transform = A(U, !0);
  }, M = (U) => {
    U.onfinish = U.oncancel = null, U.cancel();
  }, z = (U = !0) => {
    U && O(), h.forEach(({ animation: G }) => M(G)), h = [];
  }, H = (U, G) => new Animation(new KeyframeEffect(i, U, G)), I = (U, G, F = 1 / 0) => {
    const Z = { animation: U, offset: G, end: F };
    U.startTime = $t.now() + G, F < 1 / 0 && (U.onfinish = () => {
      Z.isDone = !0, h.some((k) => k.end === 1 / 0) && (M(U), h = h.filter((k) => k !== Z)), at.schedule(!1);
    }), U.oncancel = () => h.includes(Z) && at.demote(), h.push(Z);
  }, K = (U, G, F) => {
    const Z = (tt, ut) => Math.abs(U(ut) - U(tt)), k = Z(G, F);
    for (; F - G > 0.01; ) {
      const tt = (G + F) / 2;
      Z(G, tt) > Z(tt, F) ? F = tt : G = tt;
    }
    return Z(G, F) > k / 2 ? [G, F] : [];
  }, N = (U, G, F, Z) => {
    const k = Math.min(UR, Math.max(2, Math.ceil((F - G) / Yu)));
    if (Z.length * 4 > k)
      return;
    const tt = Xb(G, F, k).concat(Z).sort(bh), ut = (et) => /* @__PURE__ */ ra(G, F, et);
    let yt, D;
    for (const et of U) {
      const ct = et.numberAt(G), lt = tt.map((Ut) => et.numberAt(Ut) - ct), Tt = lt[lt.length - 1], rt = lt.some((Ut) => Math.abs(Ut) * jx > Math.abs(Tt)) ? 0 : Tt, gt = lt.map((Ut) => rt ? Ut / rt : Ut);
      if (rt && !yt)
        yt = gt, D = (Ut) => (et.numberAt(Ut) - ct) / rt;
      else if (gt.some((Ut, St) => !Ib(Ut, rt && yt[St])))
        return;
    }
    if (!yt || yt.every((et, ct) => Ib(et, ut(tt[ct]))))
      return "linear";
    const q = [], W = (et, ct = D(et)) => q.push(Ih(ct) + " " + Ih(ut(et) * 100) + "%");
    return yt.forEach((et, ct) => {
      ct && Math.abs(et - yt[ct - 1]) > 0.2 && K(D, tt[ct - 1], tt[ct]).forEach((lt) => W(lt)), W(tt[ct], et);
    }), "linear(" + q + ")";
  }, j = (U, G, F, Z) => {
    const k = [G], tt = (q, W) => U.every((et) => !(Math.abs(et.numberAt((q + W) / 2) - (et.numberAt(q) + et.numberAt(W)) / 2) > (et.name.startsWith("scale") ? HR : kR))), ut = (q, W, et) => {
      if (W - q < 1 || tt(q, W))
        k.push(W);
      else if (et < 4)
        ut(q, (q + W) / 2, et + 1), ut((q + W) / 2, W, et + 1);
      else {
        for (const ct of U)
          k.push(...K((lt) => ct.numberAt(lt), q, W));
        k.push(W);
      }
    }, yt = Xb(G, F, Math.ceil((F - G) / 100));
    for (const q of Z)
      yt.push(q, Math.min(q + 0.01, F));
    let D = G;
    for (const q of yt.sort(bh))
      q > D && ut(D, q, 0), D = q;
    return k.sort(bh);
  }, Q = (U) => {
    let G;
    for (const F of U) {
      const Z = F.tween();
      if (!Z || G?.some((k, tt) => tt < 2 ? Math.abs(Z[tt] - k) > 1 : Z[tt] !== k))
        return;
      G = Z;
    }
    return G;
  }, nt = (U, G, F, Z, k = { fill: "both" }, tt) => {
    const ut = U.flatMap((et) => et.boundaries(G, F)), yt = Z || N(U, G, F, ut), D = yt ? [G, F] : j(U, G, F, ut), q = D.map((et) => C(et, tt));
    let W = { transform: q };
    return yt || (W.offset = D.map((et) => /* @__PURE__ */ ra(G, F, et))), q.every((et) => et === q[0]) && (O(w(G, tt)), W = null), H(W, {
      ...k,
      duration: F - G,
      easing: yt || "linear"
    });
  }, ot = (U) => {
    let G = U, F = 0, Z = 0;
    const k = [], tt = [], ut = /* @__PURE__ */ new Set();
    o.clear(), d = /* @__PURE__ */ new Map();
    for (const D of r) {
      o.set(D.name, D);
      const [q, W] = D.timing(), et = q === 1 / 0;
      if (d.set(D, [D.at(U), D.speed, et]), et) {
        D.sync();
        continue;
      }
      if (D.speed < 0)
        return;
      if (W) {
        if (F) {
          const ct = (q - Z) / W;
          if (Math.abs(W - F) > 1 || Math.abs(ct - Math.round(ct)) * F > 1)
            return;
        } else
          F = W, Z = q;
        tt.push(D);
      } else
        ut.add(q);
      k.push(D), G = Math.max(G, q);
    }
    u = {}, f = Vn.filter((D) => {
      if (o.has(D))
        return !0;
      const q = u[D] = Qr(n, D);
      return q !== void 0 && !Iu(D, q);
    }), z(!1);
    const yt = !F && Q(k);
    try {
      if (yt && yt[1] > U) {
        const [D, q, W] = yt;
        I(nt(k, D, q, W), D - U, q - D);
      } else G > U && (I(nt(k, U, G), 0, G - U), ut.forEach((D) => D < G - 1 && I(H(null, { duration: D - U }), 0, D - U)));
      if (F) {
        const D = Z + Math.floor((G - Z) / F) * F;
        I(nt(tt, D, D + F, void 0, {
          iterations: 1 / 0,
          iterationStart: (G - D) / F,
          /**
           * It must not fill backwards over the finite part
           * that runs before it.
           */
          fill: "forwards"
        }, G), G - U);
      }
    } catch {
      return;
    }
    return h.length || z(), !0;
  }, it = (U) => {
    let G, F = 0;
    for (const Z of r) {
      const k = d.get(Z);
      if (!k)
        return !1;
      const [tt, ut, yt] = k, D = Z.at(U), q = Z.timing()[0] === 1 / 0;
      if (yt) {
        if (q && D === tt)
          continue;
        return !1;
      }
      const W = (D - tt) / ut, et = q ? 0 : Z.speed / ut;
      if (G === void 0)
        G = W, F = et;
      else if (Math.abs(W - G) > 1 || et !== F)
        return !1;
    }
    if (G === void 0)
      return !0;
    if (!h.length)
      return !1;
    for (const { offset: Z, end: k, isDone: tt } of h) {
      const ut = G - Z;
      if (k < 1 / 0 && (tt ? ut < k - 1 : ut < 0 || ut >= k))
        return !1;
    }
    for (const { animation: Z, offset: k, isDone: tt } of h) {
      if (tt)
        continue;
      const ut = G - k;
      F && Z.updatePlaybackRate && Z.playState === "running" && Math.abs(Number(Z.currentTime) - ut) < 20 ? Z.playbackRate !== F && Z.updatePlaybackRate(F) : F ? (Z.playbackRate = F, Z.startTime = U - ut / F) : (Z.startTime = null, Z.currentTime = ut);
    }
    return !0;
  }, vt = () => r.size ? !1 : (v = !0, wu(i) === at && Ga.delete(i), at.isJS || z(), !0), At = () => {
    const U = $t.now();
    if (at.isJS || (at.isFinishing = !0, r.forEach((Z) => {
      const [k, tt] = Z.timing();
      Z.state === "running" && Z.speed > 0 && !tt && k <= U + 1 && (Z.complete(), u[Z.name] = Qr(n, Z.name), d.has(Z) || (y = !0));
    }), at.isFinishing = !1), g = !1, v || (r.forEach((Z) => Kb(Z) && r.delete(Z)), vt()))
      return;
    for (const Z of r)
      if (!Z.canAccelerate)
        return at.demote(!0);
    at.isJS && (at.isJS = !1, y = !0, r.forEach((Z) => Z.js?.stop()));
    const G = y, F = m;
    if (y = m = !1, G || !it(U)) {
      if (F) {
        if (U - b < PR)
          return at.demote();
        b = U;
      }
      if (!ot(U))
        return at.demote();
    }
  }, at = {
    tracks: r,
    isJS: !1,
    isFinishing: !1,
    schedule(U, G) {
      v || (y || (y = U), m || (m = !!G), g || (g = !0, be.isProcessing ? Lt.render(At, !1, !0) : queueMicrotask(At)));
    },
    /**
     * End the group now, rather than when it next builds, so the
     * element's transform is the caller's again as soon as its last
     * animation is stopped.
     */
    release(U) {
      Kb(U) && r.delete(U), vt() || at.schedule(!0);
    },
    /**
     * An outside write. Rebuild once, but if it keeps happening, move
     * to the main thread.
     */
    check() {
      if (!at.isJS) {
        for (const U in u)
          if (Qr(n, U) !== u[U] && !T(U))
            return at.schedule(!0, !0);
      }
    },
    demote(U) {
      if (!(at.isJS || v))
        return r.forEach((G) => {
          G.isAccelerated() && G.sync(), U || (G.canAccelerate = !1);
        }), at.isJS = !0, d = /* @__PURE__ */ new Map(), z(), r.forEach((G) => G.state === "running" && G.js?.start()), !0;
    }
  };
  return Ga.set(i, at), at;
}
class KR extends oc {
  constructor(i) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = $t.now();
    const { keyframes: r, name: o, motionValue: u, element: f } = i, d = i;
    d.autoplay ?? (d.autoplay = !0), d.delay ?? (d.delay = 0), d.type ?? (d.type = "keyframes"), d.repeat ?? (d.repeat = 0), d.repeatDelay ?? (d.repeatDelay = 0), d.repeatType ?? (d.repeatType = "loop");
    const h = f?.KeyframeResolver || Zm;
    this.keyframeResolver = new h(r, (y, g, v) => this.onKeyframesResolved(y, g, d, !v), o, u, f), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(i, r, o, u) {
    this.keyframeResolver = void 0;
    const { name: f, type: d, velocity: h, delay: y, isHandoff: g, onUpdate: v } = o;
    this.resolvedAt = $t.now();
    const m = _R(i, f, d, h);
    m || ((jn.instantAnimations || !y) && v?.(Co(i, o, r)), i[0] = i[i.length - 1], tm(o), o.repeat = 0);
    const { onComplete: b } = o;
    o.finalKeyframe = r, o.keyframes = i, o.onComplete = () => {
      b?.(), this.notifyFinished();
    };
    const T = m && !g && jR(o), w = !T && qR(o);
    u && (T || w || this.resolvedAt !== this.createdAt) && (o.startTime ?? (o.startTime = Xm(this.createdAt, this.resolvedAt)));
    let A;
    if (T) {
      o.element = o.motionValue?.owner?.current;
      try {
        A = new MR(o);
      } catch {
        A = new wo(o);
      }
    } else w ? A = new IR(o) : A = new wo(o);
    this.pendingTimeline && (this.stopTimeline = A.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = A;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(i, r) {
    return this.finished.finally(i).then(() => {
    });
  }
  /**
   * The value now, if the animation runs on the compositor.
   */
  liveValue() {
    return this._animation?.liveValue?.();
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), xR()), this._animation;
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
  set time(i) {
    this.animation.time = i;
  }
  get speed() {
    return this.animation.speed;
  }
  get state() {
    return this.animation.state;
  }
  set speed(i) {
    this.animation.speed = i;
  }
  get startTime() {
    return this.animation.startTime;
  }
  attachTimeline(i) {
    return this._animation ? this.stopTimeline = this.animation.attachTimeline(i) : this.pendingTimeline = i, () => this.stop();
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
class FR {
  constructor(i) {
    this.stop = () => this.runAll("stop"), this.animations = i.filter(Boolean);
  }
  get finished() {
    return Promise.all(this.animations.map((i) => i.finished));
  }
  /**
   * TODO: Filter out cancelled or stopped animations before returning
   */
  getAll(i) {
    return this.animations[0][i];
  }
  setAll(i, r) {
    for (let o = 0; o < this.animations.length; o++)
      this.animations[o][i] = r;
  }
  attachTimeline(i) {
    const r = this.animations.map((o) => o.attachTimeline(i));
    return () => {
      r.forEach((o, u) => {
        o && o(), this.animations[u].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  set time(i) {
    this.setAll("time", i);
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(i) {
    this.setAll("speed", i);
  }
  get state() {
    return this.getAll("state");
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    return Fb(this.animations, "duration");
  }
  get iterationDuration() {
    return Fb(this.animations, "iterationDuration");
  }
  runAll(i) {
    this.animations.forEach((r) => r[i]());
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
function Fb(n, i) {
  let r = 0;
  for (let o = 0; o < n.length; o++) {
    const u = n[o][i];
    u !== null && u > r && (r = u);
  }
  return r;
}
class nm extends FR {
  then(i, r) {
    return this.finished.finally(i).then(() => {
    });
  }
}
const Zb = /* @__PURE__ */ new WeakMap(), ZR = (n, i = "") => `${n}:${i}`;
function QR(n) {
  let i = Zb.get(n);
  return i || (i = /* @__PURE__ */ new Map(), Zb.set(n, i)), i;
}
function Vx(n, i, r, o = 0, u = 1) {
  const f = Array.from(n).sort((g, v) => g.sortNodePosition(v)).indexOf(i), d = n.size, h = (d - 1) * o;
  return typeof r == "function" ? r(f, d) : u === 1 ? f * o : h - f * o;
}
const Qb = 30, JR = (n) => !isNaN(parseFloat(n)), Du = {
  current: void 0
};
class So {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(i, r = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (o) => {
      const u = $t.now();
      if (this.updatedAt !== u && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(o), this.current !== this.prev && (this.dirty(), this.dependents))
        for (const f of this.dependents)
          f.dirty();
    }, this.hasAnimated = !1, this.setCurrent(i), this.owner = r.owner;
  }
  setCurrent(i) {
    this.current = i, this.updatedAt = $t.now(), this.canTrackVelocity === null && i !== void 0 && (this.canTrackVelocity = JR(this.current));
  }
  setPrevFrameValue(i = this.current) {
    this.prevFrameValue = i, this.prevUpdatedAt = this.updatedAt;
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
  onChange(i) {
    return this.on("change", i);
  }
  on(i, r) {
    var o;
    return i === "change" ? this.onChangeSubscribe(r) : ((o = this.events)[i] || (o[i] = new Pu())).add(r);
  }
  onChangeSubscribe(i) {
    const { events: r } = this;
    return !r.change && !this.changeSubscriber ? this.changeSubscriber = i : (r.change || (r.change = new Pu(), r.change.add(this.changeSubscriber), this.changeSubscriber = void 0), r.change.add(i)), () => {
      this.changeSubscriber === i ? this.changeSubscriber = void 0 : r.change?.remove(i), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    Lt.read(() => {
      !this.changeSubscriber && !this.events.change?.getSize() && this.stop();
    });
  }
  clearListeners() {
    this.changeSubscriber = void 0;
    for (const i in this.events)
      this.events[i].clear();
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   */
  attach(i, r) {
    this.passiveEffect = i, this.stopPassiveEffect = r;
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
  set(i) {
    this.passiveEffect ? this.passiveEffect(i, this.updateAndNotify) : this.updateAndNotify(i);
  }
  setWithVelocity(i, r, o) {
    this.set(r), this.prev = void 0, this.prevFrameValue = i, this.prevUpdatedAt = this.updatedAt - o;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(i, r = !0) {
    r && (this.updatedAt = $t.now(), this.stop()), this.updateAndNotify(i), this.prev = i, this.prevUpdatedAt = this.prevFrameValue = void 0, this.stopPassiveEffect?.();
  }
  dirty() {
    const { current: i, changeSubscriber: r } = this;
    r ? r(i) : this.events.change?.notify(i);
  }
  addDependent(i) {
    (this.dependents || (this.dependents = /* @__PURE__ */ new Set())).add(i);
  }
  removeDependent(i) {
    this.dependents?.delete(i);
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    Du.current?.push(this);
    const i = this.animation?.liveValue?.();
    return i === void 0 ? this.current : i;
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
    const i = $t.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || i - this.updatedAt > Qb)
      return 0;
    const r = Math.min(this.updatedAt - this.prevUpdatedAt, Qb);
    return /* @__PURE__ */ XS(parseFloat(this.current) - parseFloat(this.prevFrameValue), r);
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
  start(i) {
    return this.stop(), new Promise((r) => {
      this.hasAnimated = !0;
      let o = !1, u;
      u = i(() => {
        o = !0, this.events.animationComplete?.notify(), this.animation === u && (this.animation = void 0), r();
      }), o || (this.animation = u), this.events.animationStart?.notify();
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
function ni(n, i) {
  return new So(n, i);
}
function Wm(n, i) {
  if (n?.inherit && i) {
    const { inherit: r, ...o } = n;
    return { ...i, ...o };
  }
  return n;
}
function lc(n, i) {
  const r = n?.[i] ?? n?.default ?? n;
  return r !== n ? Wm(r, n) : r;
}
const $R = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, WR = (n) => ({
  type: "spring",
  stiffness: 550,
  damping: n === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), tM = {
  type: "keyframes",
  duration: 0.8
}, eM = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, nM = (n, { keyframes: i }) => i.length > 2 ? tM : un.has(n) ? n.startsWith("scale") ? WR(i[1]) : $R : eM, iM = /* @__PURE__ */ new Set([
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
function aM(n) {
  for (const i in n)
    if (!iM.has(i))
      return !0;
  return !1;
}
const uc = (n, i, r, o = {}, u, f) => (d) => {
  const h = lc(o, n) || {}, y = h.delay || o.delay || 0;
  let { elapsed: g = 0 } = o;
  g = g - /* @__PURE__ */ He(y);
  const v = {
    keyframes: Array.isArray(r) ? r : [null, r],
    ease: "easeOut",
    velocity: i.getVelocity(),
    ...h,
    delay: -g,
    onUpdate: (b) => {
      i.set(b), h.onUpdate && h.onUpdate(b);
    },
    onComplete: () => {
      d(), h.onComplete && h.onComplete();
    },
    name: n,
    motionValue: i,
    element: f ? void 0 : u,
    hasOnUpdate: !!h.onUpdate
  };
  aM(h) || Object.assign(v, nM(n, v)), v.duration && (v.duration = /* @__PURE__ */ He(v.duration)), v.repeatDelay && (v.repeatDelay = /* @__PURE__ */ He(v.repeatDelay)), v.from !== void 0 && (v.keyframes[0] = v.from);
  let m = !1;
  if ((v.type === !1 || v.duration === 0 && !v.repeatDelay) && (tm(v), v.delay === 0 && (m = !0)), (jn.instantAnimations || jn.skipAnimations || u?.shouldSkipAnimations || h.skipAnimations) && (m = !0, tm(v), v.delay = 0), v.allowFlatten = !h.type && !h.ease, m && !f && i.get() !== void 0) {
    const b = Co(v.keyframes, h);
    if (b !== void 0) {
      Lt.update(() => {
        v.onUpdate(b), v.onComplete();
      });
      return;
    }
  }
  return h.isSync ? new wo(v) : new KR(v);
}, rM = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function sM(n) {
  const i = rM.exec(n);
  if (!i)
    return [,];
  const [, r, o, u] = i;
  return [`--${r ?? o}`, u];
}
function tp(n, i, r = 1) {
  const [o, u] = sM(n);
  if (!o)
    return;
  const f = window.getComputedStyle(i).getPropertyValue(o);
  if (f) {
    const d = f.trim();
    return _m(d) ? parseFloat(d) : d;
  }
  return ac(u) ? tp(u, i, r + 1) : u;
}
function oM(n) {
  const i = [{}, {}];
  return n?.values.forEach((r, o) => {
    i[0][o] = r.get(), i[1][o] = r.getVelocity();
  }), i;
}
function Lx(n, i, r, o) {
  const u = (f) => typeof f == "function" ? f(r !== void 0 ? r : n.custom, ...oM(o)) : f;
  return i = u(i), typeof i == "string" && (i = n.variants && n.variants[i]), u(i);
}
function ka(n, i, r) {
  return Lx(n.getProps(), i, r, n);
}
const Bx = (n, i) => i === "exit" ? n.presenceContext?.custom : void 0, ep = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Vn
]), lM = (n) => Array.isArray(n);
function uM(n, i, r) {
  n.hasValue(i) ? n.getValue(i).set(r) : n.addValue(i, ni(r));
}
function cM(n) {
  return lM(n) ? n[n.length - 1] || 0 : n;
}
function fM(n, i) {
  const r = ka(n, i);
  let { transitionEnd: o = {}, transition: u = {}, ...f } = r || {};
  f = { ...f, ...o };
  for (const d in f) {
    const h = cM(f[d]);
    uM(n, d, h);
  }
}
const le = (n) => !!(n && n.getVelocity);
function dM(n) {
  return !!(le(n) && n.add);
}
function im(n, i) {
  const r = n.getValue("willChange");
  if (dM(r))
    return r.add(i);
  if (!r && jn.WillChange) {
    const o = new jn.WillChange("auto");
    n.addValue("willChange", o), o.add(i);
  }
}
const Ux = "data-framer-appear-id";
function kx(n) {
  return n.props[Ux];
}
const hM = typeof window < "u";
function mM({ protectedKeys: n, needsAnimating: i }, r) {
  const o = r in n && !i[r];
  return i[r] = !1, o;
}
function Hx(n, i, { delay: r = 0, transitionOverride: o, type: u } = {}) {
  let { transition: f, transitionEnd: d, ...h } = i;
  const y = n.getDefaultTransition();
  f = f ? Wm(f, y) : y;
  const g = f?.reduceMotion, v = f?.skipAnimations;
  o && (f = o);
  const m = [], b = u && n.animationState?.getState()[u], T = f?.path;
  T && (T.animateValues ? T.animateValues((w) => n.getValue(w, n.latestValues[w] ?? 0), h, f, r, m) : T.animateVisualElement?.(n, h, f, r, m));
  for (const w in h) {
    const A = n.getValue(w, n.latestValues[w] ?? null), C = h[w];
    if (C === void 0 || b && mM(b, w))
      continue;
    const O = {
      delay: r,
      ...lc(b?.out[w] || f || {}, w)
    };
    v && (O.skipAnimations = !0);
    const M = A.get();
    if (M !== void 0 && !A.isAnimating() && !Array.isArray(C) && C === M && !O.velocity) {
      Lt.update(() => A.set(C));
      continue;
    }
    let z = !1;
    if (hM && window.MotionHandoffAnimation) {
      const K = kx(n);
      if (K) {
        const N = window.MotionHandoffAnimation(K, w, Lt);
        N !== null && (O.startTime = N, z = !0);
      }
    }
    im(n, w);
    const H = g ?? n.shouldReduceMotion;
    A.start(uc(w, A, C, H && ep.has(w) ? { type: !1 } : O, n, z));
    const I = A.animation;
    I && m.push(I);
  }
  if (d) {
    const w = () => Lt.update(() => {
      d && fM(n, d);
    });
    m.length ? Promise.all(m).then(w) : w();
  }
  return m;
}
function am(n, i, r = {}) {
  const o = ka(n, i, Bx(n, r.type)), u = r.transitionOverride || (o?.transition ?? (n.getDefaultTransition() || {})), f = () => Promise.all(o ? Hx(n, o, r) : []), d = (y = 0) => {
    const { variantChildren: g } = n, { delayChildren: v = 0, staggerChildren: m, staggerDirection: b } = u, T = [];
    return g?.forEach((w) => {
      w.notify("AnimationStart", i), T.push(am(w, i, {
        ...r,
        delay: y + (typeof v == "function" ? 0 : v) + Vx(g, w, v, m, b)
      }).then(() => w.notify("AnimationComplete", i)));
    }), Promise.all(T);
  }, { when: h } = u;
  return h ? h === "beforeChildren" ? f().then(() => d()) : d().then(f) : Promise.all([f(), d(r.delay)]);
}
function pM(n, i, r = {}) {
  return n.notify("AnimationStart", i), (Array.isArray(i) ? Promise.all(i.map((u) => am(n, u, r))) : typeof i == "string" ? am(n, i, r) : Promise.all(Hx(n, ka(n, i, r.custom), r))).then(() => {
    n.notify("AnimationComplete", i);
  });
}
const gM = {
  test: (n) => n === "auto",
  parse: (n) => n
}, yM = (n) => (i) => i.test(n), vM = [fs, mt, ti, Si, vD, yD, gM], Jb = (n) => vM.find(yM(n));
function bM(n) {
  return typeof n == "number" ? n === 0 : n !== null ? n === "none" || n === "0" || zm(n) : !0;
}
const SM = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function xM(n, i, r) {
  let o = 0, u;
  for (; o < n.length && !u; ) {
    const f = n[o];
    typeof f == "string" && !SM.has(f) && AD(f) && (u = n[o]), o++;
  }
  if (u && r)
    for (const f of i)
      n[f] !== u && (n[f] = Km(r, u));
}
class Px extends Zm {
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
    const { unresolvedKeyframes: i, element: r, motionValue: o } = this, u = i[0] ?? o?.get();
    if (!r?.current || u === void 0)
      return !1;
    for (let f = 0; f < i.length; f++)
      if (fh(f ? i[f] : u))
        return !1;
    return !0;
  }
  readKeyframes() {
    const { unresolvedKeyframes: i, element: r, name: o } = this;
    if (!r?.current)
      return;
    super.readKeyframes();
    for (let v = 0; v < i.length; v++) {
      let m = i[v];
      if (typeof m == "string" && (m = m.trim(), ac(m))) {
        const b = tp(m, r.current);
        b !== void 0 && (i[v] = b), v === i.length - 1 && (this.finalKeyframe = m);
      }
    }
    if (this.resolveNoneKeyframes(), !ep.has(o) || i.length !== 2)
      return;
    const [u, f] = i;
    if (typeof u == "number" && typeof f == "number")
      return;
    const d = Jb(u), h = Jb(f), y = fh(u), g = fh(f);
    if (y !== g && vh[o]) {
      this.needsMeasurement = !0;
      return;
    }
    if (d !== h)
      if (Ub(d) && Ub(h))
        for (let v = 0; v < i.length; v++) {
          const m = i[v];
          typeof m == "string" && (i[v] = parseFloat(m));
        }
      else vh[o] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: i, name: r } = this, o = [];
    for (let u = 0; u < i.length; u++)
      (i[u] === null || bM(i[u])) && o.push(u);
    o.length && xM(i, o, r);
  }
  measure() {
    const { element: i, name: r } = this;
    return vh[r](window.getComputedStyle(i.current), () => i.measureViewportBox());
  }
  measureInitialState() {
    const { element: i, unresolvedKeyframes: r, name: o } = this;
    if (!i?.current)
      return;
    o === "height" && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = this.measure(), r[0] = this.measuredOrigin;
    const u = r[r.length - 1];
    u !== void 0 && this.motionValue?.jump(u, !1);
  }
  measureEndState() {
    const { element: i, unresolvedKeyframes: r } = this;
    if (!i?.current)
      return;
    this.motionValue?.jump(this.measuredOrigin, !1);
    const o = r.length - 1, u = r[o];
    r[o] = this.measure(), u !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = u), this.resolveNoneKeyframes();
  }
}
const cc = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], TM = /* @__PURE__ */ new Set([
  // Border props
  "borderWidth",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderRadius",
  ...cc,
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
function EM(n, i) {
  for (let r = 0; r < n.length; r++)
    typeof n[r] == "number" && TM.has(i) && (n[r] = n[r] + "px");
}
const np = [];
function AM(n) {
  Gx(n), np.unshift(n);
}
function Gx(n) {
  Ha(np, n);
}
function CM(n) {
  return np.find((i) => i.test(n));
}
function qx(n, i, r = {}, o) {
  const u = [], { velocity: f, path: d } = r, h = r.reduceMotion ?? o?.shouldReduceMotion;
  d?.animateValues && o && (i = { ...i }, d.animateValues(n, i, r, 0, u));
  for (const g in i) {
    if (g === "transition" || g === "transitionEnd")
      continue;
    const v = i[g];
    if (v === void 0)
      continue;
    const m = n(g), b = m.get();
    if (b !== void 0 && !m.isAnimating() && !Array.isArray(v) && v === b && !f) {
      Lt.update(() => m.set(v));
      continue;
    }
    m.start(uc(g, m, v, h && ep.has(g) ? { type: !1 } : r, o)), m.animation && u.push(m.animation);
  }
  const { transitionEnd: y } = i;
  if (y) {
    const g = () => Lt.update(() => {
      for (const v in y)
        n(v).set(y[v]);
    });
    u.length ? Promise.all(u).then(g) : g();
  }
  return u;
}
function Yx(n, i, r, o, u) {
  return qx((f) => {
    let d = n.get(i, f);
    if (!d) {
      let h;
      if (!u) {
        const y = r[f];
        h = wM(y) ?? n.read(i, f, y);
      }
      d = ni(h, { owner: u }), n(i, { [f]: d });
    }
    return d;
  }, r, o, u);
}
function wM(n) {
  const i = Array.isArray(n) ? n[0] : void 0;
  return i === null ? void 0 : i;
}
function es(n) {
  return Nm(n) && "offsetHeight" in n && !("ownerSVGElement" in n);
}
function hs(n) {
  return Nm(n) && "ownerSVGElement" in n;
}
const Wn = {};
function ip(n) {
  return Wn.current?.add(n), n;
}
const ap = (n) => Wn.current ? Wn.current.bind(n) : n;
function fc(n, i, r) {
  if (n == null)
    return [];
  if (n instanceof EventTarget)
    return [n];
  if (typeof n == "string") {
    const o = i ? i.current : Wn.current?.root || document, u = r?.[n] ?? o.querySelectorAll(n);
    return u ? Array.from(u) : [];
  }
  return Array.from(n).filter((o) => o != null);
}
class DM {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(i = Lt.render) {
    this.step = i, this.values = /* @__PURE__ */ new Map(), this.pending = [], this.numPending = 0, this.flush = () => {
      const { pending: r, numPending: o } = this;
      this.numPending = 0;
      for (let u = 0; u < o; u++)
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
  set(i, r, o, u) {
    if (this.values.get(i)?.onRemove(), u)
      for (const y of this.values.values())
        y.value === u && (o = y.render);
    const f = () => o && this.schedule(o);
    r.get() !== void 0 && f();
    const d = r.on("change", f), h = () => {
      d(), o && !u && this.cancel(o), this.values.get(i)?.onRemove === h && this.values.delete(i);
    };
    return this.values.set(i, {
      value: r,
      render: u ? void 0 : o,
      onRemove: h
    }), h;
  }
  get(i) {
    return this.values.get(i)?.value;
  }
  /**
   * Detach every value from this state and return them, so another
   * renderer can take them over. The state stays cached by its effect,
   * so the bound transforms are reset too rather than leaking into
   * values bound later.
   */
  release() {
    const i = /* @__PURE__ */ new Map();
    return this.values.forEach((r, o) => {
      i.set(o, r.value), r.onRemove();
    }), this.transformKeys = this.transformValues = void 0, i;
  }
  schedule(i) {
    const { pending: r, numPending: o } = this;
    for (let u = 0; u < o; u++)
      if (r[u] === i)
        return;
    o || this.step(this.flush), r[this.numPending++] = i;
  }
  cancel(i) {
    const { pending: r } = this;
    for (let o = 0; o < this.numPending; o++)
      if (r[o] === i) {
        r[o] = r[--this.numPending];
        return;
      }
  }
}
function rp(n, { step: i, ...r } = {}) {
  const o = /* @__PURE__ */ new WeakMap();
  return Object.assign((f, d) => {
    const h = o.get(f) ?? new DM(i);
    o.set(f, h);
    const y = [];
    for (const g in d) {
      const v = d[g], m = n(f, h, g, v);
      y.push(m);
    }
    return () => {
      for (const g of y)
        g();
    };
  }, r, {
    get: (f, d) => o.get(f)?.get(d),
    flush: (f) => o.get(f)?.flush(),
    state: (f) => o.get(f)
  });
}
function RM(n) {
  let i = "";
  const { transformKeys: r = [], transformValues: o = {} } = n;
  for (let f = 0; f < r.length; f++) {
    const d = r[f], h = o[d].getCurrent();
    h !== void 0 && (Iu(d, h) || (i += (i && " ") + Ro(d, h)));
  }
  const u = n.get("pathRotation")?.get();
  return u && (i += (i && " ") + Ro("rotate", u)), i || "none";
}
const Ix = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Sh = (n, i) => Pa(n.get(i)?.get(), Ei[i]), sp = (n, i, r, o) => {
  let u, f;
  if (un.has(r)) {
    if (r !== "pathRotation") {
      const d = i.transformKeys ?? (i.transformKeys = []);
      (i.transformValues ?? (i.transformValues = {}))[r] = o, d.includes(r) || (d.push(r), d.sort((h, y) => Vn.indexOf(h) - Vn.indexOf(y)));
    }
    i.get("transform") || (!es(n) && !i.get("transformBox") && sp(n, i, "transformBox", new So("fill-box")), i.set("transform", new So("none"), () => {
      Ga.get(n)?.check(), n.style.transform = RM(i);
    })), f = i.get("transform");
  } else Ix.has(r) ? (i.get("transformOrigin") || i.set("transformOrigin", new So(""), () => {
    const d = Sh(i, "originX") ?? "50%", h = Sh(i, "originY") ?? "50%", y = Sh(i, "originZ") ?? 0;
    n.style.transformOrigin = `${d} ${h} ${y}`;
  }), f = i.get("transformOrigin")) : ds(r) ? u = () => {
    n.style.setProperty(r, o.getCurrent());
  } : u = () => {
    n.style[r] = Pa(o.getCurrent(), Ei[r]);
  };
  return i.set(r, o, u, f);
}, MM = (n) => es(n) || hs(n), Xx = (n, i) => {
  if (un.has(i))
    return Cx(n, i);
  const r = getComputedStyle(n), o = ds(i) ? r.getPropertyValue(i) : r[i];
  return typeof o == "string" && o.trim() || 0;
}, OM = /* @__PURE__ */ rp(sp, {
  test: MM,
  read: Xx
});
function Mo(n) {
  return n.replace(/([A-Z])/g, (i) => `-${i.toLowerCase()}`);
}
function op(n, i, r) {
  const { style: o, vars: u, transformOrigin: f } = n;
  let d = !1, h = !1;
  for (const y in i) {
    const g = i[y];
    if (un.has(y)) {
      d = !0;
      continue;
    } else if (nx(y)) {
      u[y] = g;
      continue;
    } else {
      const v = Pa(g, Ei[y]);
      y.startsWith("origin") ? (h = !0, f[y] = v) : o[y] = v;
    }
  }
  if (i.transform || (d || r ? o.transform = BR(i, n.transform, r) : o.transform && (o.transform = "none")), h) {
    const { originX: y = "50%", originY: g = "50%", originZ: v = 0 } = f;
    o.transformOrigin = `${y} ${g} ${v}`;
  }
}
const _M = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, NM = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function zM(n, i, r = 1, o = 0, u = !0) {
  n.pathLength = 1;
  const f = u ? _M : NM;
  n[f.offset] = `${-o}`, n[f.array] = `${i} ${r}`;
}
const lp = [
  "transform",
  "opacity",
  "clipPath",
  "filter",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Kx(n, {
  attrX: i,
  attrY: r,
  attrScale: o,
  pathLength: u,
  pathSpacing: f = 1,
  pathOffset: d = 0,
  // This is object creation, which we try to avoid per-frame.
  ...h
}, y, g, v) {
  if (op(n, h, g), y) {
    n.style.viewBox && (n.attrs.viewBox = n.style.viewBox);
    return;
  }
  n.attrs = n.style, n.style = {};
  const { attrs: m, style: b } = n;
  for (const T of lp)
    m[T] !== void 0 && (b[T] = m[T], delete m[T]);
  (b.transform || m.transformOrigin) && (b.transformOrigin = m.transformOrigin ?? "50% 50%", delete m.transformOrigin), b.transform && (b.transformBox = v?.transformBox ?? "fill-box", delete m.transformBox), i !== void 0 && (m.x = i), r !== void 0 && (m.y = r), o !== void 0 && (m.scale = o), u !== void 0 && zM(m, u, f, d, !1);
}
function jM(n, i) {
  if (!(i in n))
    return !1;
  const r = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(n), i) || Object.getOwnPropertyDescriptor(n, i);
  return r && typeof r.set == "function";
}
const $b = (n, i, r, o, u = r) => {
  const f = jM(n, u);
  !f && (u.startsWith("data") || u.startsWith("aria")) && (u = Mo(u));
  const d = Ei[r] || Ei[u], h = f ? () => {
    n[u] = Pa(o.get(), Ei[r]);
  } : () => {
    const y = Pa(o.get(), d);
    y == null ? n.removeAttribute(u) : n.setAttribute(u, String(y));
  };
  return i.set(r, o, h);
};
function VM(n, i, r, o) {
  return Lt.render(() => n.setAttribute("pathLength", "1")), r === "pathOffset" ? i.set(r, o, () => {
    const u = o.get();
    n.setAttribute("stroke-dashoffset", `${-u}`);
  }) : (i.get("stroke-dasharray") || i.set("stroke-dasharray", new So("1 1"), () => {
    const u = i.get("pathLength")?.get() ?? 1, f = i.get("pathSpacing")?.get();
    n.setAttribute("stroke-dasharray", `${u} ${f ?? 1 - Number(u)}`);
  }), i.set(r, o, void 0, i.get("stroke-dasharray")));
}
const LM = (n, i, r, o) => r.startsWith("path") && !un.has(r) ? VM(n, i, r, o) : r.startsWith("attr") ? $b(n, i, r, o, Fx(r)) : r === "d" ? i.set(r, o, () => {
  const f = o.get()?.replace(/path\(|["')]/g, "");
  f === void 0 ? n.removeAttribute(r) : n.setAttribute(r, f);
}) : (un.has(r) || Ix.has(r) || ds(r) || r in n.style ? sp : $b)(n, i, r, o), BM = (n, i) => un.has(i) ? Ei[i]?.default || 0 : ds(i) || lp.includes(i) ? Xx(n, i) || n.getAttribute(Mo(i)) || 0 : (i = Fx(i), n.getAttribute(Mo(i)) ?? n.getAttribute(i) ?? void 0), UM = /* @__PURE__ */ rp(LM, {
  test: hs,
  read: BM
});
function Fx(n) {
  return n.replace(/^attr([A-Z])/, (i, r) => r.toLowerCase());
}
function Zx({ top: n, left: i, right: r, bottom: o }) {
  return {
    x: { min: i, max: r },
    y: { min: n, max: o }
  };
}
function kM({ x: n, y: i }) {
  return { top: i.min, right: n.max, bottom: i.max, left: n.min };
}
function HM(n, i) {
  if (!i)
    return n;
  const r = i({ x: n.left, y: n.top }), o = i({ x: n.right, y: n.bottom });
  return {
    top: r.y,
    left: r.x,
    bottom: o.y,
    right: o.x
  };
}
function xh(n) {
  return n === void 0 || n === 1;
}
function rm({ scale: n, scaleX: i, scaleY: r }) {
  return !xh(n) || !xh(i) || !xh(r);
}
const ls = [
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skewX",
  "skewY"
];
function Va(n) {
  return rm(n) || Jx(n) || Qx(n);
}
function Qx(n) {
  return n.z || n.rotate || n.rotateX || n.rotateY || n.rotateZ || n.skewX || n.skewY;
}
function Jx(n) {
  return Wb(n.x) || Wb(n.y);
}
function Wb(n) {
  return n && n !== "0%";
}
function Xu(n, i, r) {
  const o = n - r, u = i * o;
  return r + u;
}
function t1(n, i, r, o, u) {
  return u !== void 0 && (n = Xu(n, u, o)), Xu(n, r, o) + i;
}
function sm(n, i = 0, r = 1, o, u) {
  n.min = t1(n.min, i, r, o, u), n.max = t1(n.max, i, r, o, u);
}
function $x(n, { x: i, y: r }) {
  sm(n.x, i.translate, i.scale, i.originPoint), sm(n.y, r.translate, r.scale, r.originPoint);
}
const e1 = 0.999999999999, n1 = 1.0000000000001;
function PM(n, i, r, o = !1) {
  const u = r.length;
  if (!u)
    return;
  i.x = i.y = 1;
  let f, d;
  for (let h = 0; h < u; h++)
    f = r[h], d = f.projectionDelta, f.options.visualElement?.props.style?.display !== "contents" && (o === !0 && f.options.layoutScroll && f.scroll && f !== f.root && (Nn(n.x, -f.scroll.offset.x), Nn(n.y, -f.scroll.offset.y)), d && (i.x *= d.x.scale, i.y *= d.y.scale, $x(n, d)), o && (o.path?.[h] || o) !== f && Va(f.latestValues) && Ru(n, f.latestValues, f.layout?.layoutBox));
  i.x < n1 && i.x > e1 && (i.x = 1), i.y < n1 && i.y > e1 && (i.y = 1);
}
function Nn(n, i) {
  n.min += i, n.max += i;
}
function i1(n, i, r, o, u = 0.5) {
  const f = Xt(n.min, n.max, u);
  sm(n, i, r, f, o);
}
function a1(n, i) {
  return typeof n == "string" ? parseFloat(n) / 100 * (i.max - i.min) : n;
}
function Ru(n, i, r) {
  const o = r ?? n;
  i1(n.x, a1(i.x, o.x), i.scaleX, i.scale, i.originX), i1(n.y, a1(i.y, o.y), i.scaleY, i.scale, i.originY);
}
function up(n, i) {
  return Zx(HM(n.getBoundingClientRect(), i));
}
function GM(n, i, r) {
  const o = up(n, r), { scroll: u } = i;
  return u && (Nn(o.x, u.offset.x), Nn(o.y, u.offset.y)), o;
}
const qM = () => ({
  x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
  y: document.documentElement.scrollTop || document.body?.scrollTop || 0
}), YM = {}, IM = (n) => hs(n) ? UM : OM;
class XM {
  constructor(i, r) {
    this.effect = i, this.current = r, this.KeyframeResolver = Px;
  }
  getValue(i) {
    return this.effect.get(this.current, i);
  }
  readValue(i, r) {
    return this.effect.read(this.current, i, r);
  }
  render() {
    this.effect.flush(this.current);
  }
  measureViewportBox() {
    return up(this.current);
  }
  getProps() {
    return YM;
  }
}
function KM(n, i, r, o) {
  if (Wn.current?.track(n), o)
    return qx((f) => o.getValue(f, null), i, r, o);
  const u = IM(n);
  return Yx(u, n, i, r, new XM(u, n));
}
const FM = /* @__PURE__ */ rp((n, i, r, o) => i.set(r, o, () => {
  n[r] = o.get();
}), {
  test: (n) => Nm(n),
  read: (n, i) => {
    const r = n[i];
    return typeof r == "string" || typeof r == "number" ? r : void 0;
  }
}), { schedule: Oo } = /* @__PURE__ */ ux(queueMicrotask, !1);
function cp(n, i, r) {
  const o = le(n) ? n : ni(n);
  return o.start(uc("", o, i, r)), o.animation;
}
const vo = {};
function ZM(n, i) {
  const r = $t.now();
  n = ap(n);
  const o = ({ timestamp: u }) => {
    const f = u - r;
    f >= i && (ei(o), n(f - i));
  };
  return Lt.setup(o, !0), ip(() => ei(o));
}
function QM(n) {
  return n && typeof n == "object" && Object.prototype.hasOwnProperty.call(n, "current");
}
function JM(n) {
  return hs(n) && n.tagName === "svg";
}
function Mu(n) {
  return le(n) ? n.get() : n;
}
const Jr = (n) => typeof n == "number" ? n : parseFloat(n), $M = cc.length, r1 = (n) => typeof n == "number" || mt.test(n);
function WM(n, i, r, o, u, f) {
  u ? (n.opacity = Xt(0, r.opacity ?? 1, t3(o)), n.opacityExit = Xt(i.opacity ?? 1, 0, e3(o))) : f && (n.opacity = Xt(i.opacity ?? 1, r.opacity ?? 1, o));
  for (let d = 0; d < $M; d++) {
    const h = cc[d];
    let y = s1(i, h), g = s1(r, h);
    if (y === void 0 && g === void 0)
      continue;
    y || (y = 0), g || (g = 0), y === 0 || g === 0 || r1(y) === r1(g) ? (n[h] = Math.max(Xt(Jr(y), Jr(g), o), 0), (ti.test(g) || ti.test(y)) && (n[h] += "%")) : n[h] = g;
  }
  for (let d = 0; d < ls.length; d++) {
    const h = ls[d];
    (i[h] || r[h]) && (n[h] = Xt(i[h] || 0, r[h] || 0, o));
  }
}
function s1(n, i) {
  return n[i] !== void 0 ? n[i] : n.borderRadius;
}
const t3 = /* @__PURE__ */ Wx(0, 0.5, JS), e3 = /* @__PURE__ */ Wx(0.5, 0.95, zn);
function Wx(n, i, r) {
  return (o) => o < n ? 0 : o > i ? 1 : r(/* @__PURE__ */ ra(n, i, o));
}
function om(n, i) {
  n.min = i.min, n.max = i.max;
}
function Mn(n, i) {
  om(n.x, i.x), om(n.y, i.y);
}
function o1(n, i) {
  n.translate = i.translate, n.scale = i.scale, n.originPoint = i.originPoint, n.origin = i.origin;
}
const tT = 1e-4, n3 = 1 - tT, i3 = 1 + tT, eT = 0.01, a3 = 0 - eT, r3 = 0 + eT;
function Ke(n) {
  return n.max - n.min;
}
function s3(n, i, r) {
  return Math.abs(n - i) <= r;
}
function l1(n, i, r, o = 0.5) {
  n.origin = o, n.originPoint = Xt(i.min, i.max, n.origin), n.scale = Ke(r) / Ke(i), n.translate = Xt(r.min, r.max, n.origin) - n.originPoint, (n.scale >= n3 && n.scale <= i3 || isNaN(n.scale)) && (n.scale = 1), (n.translate >= a3 && n.translate <= r3 || isNaN(n.translate)) && (n.translate = 0);
}
function Ku(n, i, r, o) {
  l1(n.x, i.x, r.x, o?.originX), l1(n.y, i.y, r.y, o?.originY);
}
function u1(n, i, r, o = 0) {
  const u = o ? Xt(r.min, r.max, o) : r.min;
  n.min = u + i.min, n.max = n.min + Ke(i);
}
function o3(n, i, r, o) {
  u1(n.x, i.x, r.x, o?.x), u1(n.y, i.y, r.y, o?.y);
}
function c1(n, i, r, o = 0) {
  const u = o ? Xt(r.min, r.max, o) : r.min;
  n.min = i.min - u, n.max = n.min + Ke(i);
}
function Fu(n, i, r, o) {
  c1(n.x, i.x, r.x, o?.x), c1(n.y, i.y, r.y, o?.y);
}
function f1(n, i, r, o, u) {
  return n -= i, n = Xu(n, 1 / r, o), u !== void 0 && (n = Xu(n, 1 / u, o)), n;
}
function l3(n, i = 0, r = 1, o = 0.5, u, f = n, d = n) {
  if (ti.test(i) && (i = parseFloat(i), i = Xt(d.min, d.max, i / 100) - d.min), typeof i != "number")
    return;
  let h = Xt(f.min, f.max, o);
  n === f && (h -= i), n.min = f1(n.min, i, r, h, u), n.max = f1(n.max, i, r, h, u);
}
function d1(n, i, [r, o, u], f, d) {
  l3(n, i[r], i[o], i[u], i.scale, f, d);
}
const u3 = ["x", "scaleX", "originX"], c3 = ["y", "scaleY", "originY"];
function h1(n, i, r, o) {
  d1(n.x, i, u3, r?.x, o?.x), d1(n.y, i, c3, r?.y, o?.y);
}
const m1 = (n) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(n), p1 = m1("applewebkit/") && !m1("chrome/") ? Math.round : zn;
function g1(n) {
  n.min = p1(n.min), n.max = p1(n.max);
}
function f3(n) {
  g1(n.x), g1(n.y);
}
const y1 = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), $r = () => ({
  x: y1(),
  y: y1()
}), v1 = () => ({ min: 0, max: 0 }), ve = () => ({
  x: v1(),
  y: v1()
});
function b1(n) {
  return n.translate === 0 && n.scale === 1;
}
function nT(n) {
  return b1(n.x) && b1(n.y);
}
function S1(n, i) {
  return n.min === i.min && n.max === i.max;
}
function d3(n, i) {
  return S1(n.x, i.x) && S1(n.y, i.y);
}
function x1(n, i) {
  return Math.round(n.min) === Math.round(i.min) && Math.round(n.max) === Math.round(i.max);
}
function iT(n, i) {
  return x1(n.x, i.x) && x1(n.y, i.y);
}
function T1(n) {
  return Ke(n.x) / Ke(n.y);
}
function E1(n, i) {
  return n.translate === i.translate && n.scale === i.scale && n.originPoint === i.originPoint;
}
class h3 {
  constructor() {
    this.members = [];
  }
  add(i) {
    Om(this.members, i);
    for (let r = this.members.length - 1; r >= 0; r--) {
      const o = this.members[r];
      if (o === i || o === this.lead || o === this.prevLead)
        continue;
      const u = o.instance;
      (!u || u.isConnected === !1) && !o.snapshot && (Ha(this.members, o), o.unmount());
    }
    i.scheduleRender();
  }
  remove(i) {
    if (Ha(this.members, i), i === this.prevLead && (this.prevLead = void 0), i === this.lead) {
      const r = this.members[this.members.length - 1];
      r && this.promote(r);
    }
  }
  relegate(i) {
    for (let r = this.members.indexOf(i) - 1; r >= 0; r--) {
      const o = this.members[r];
      if (o.isPresent !== !1 && o.instance?.isConnected !== !1)
        return this.promote(o), !0;
    }
    return !1;
  }
  promote(i, r) {
    const o = this.lead;
    if (i !== o && (this.prevLead = o, this.lead = i, i.show(), o)) {
      o.updateSnapshot(), i.scheduleRender();
      const { layoutDependency: u } = o.options, { layoutDependency: f } = i.options;
      (u === void 0 || u !== f) && (i.resumeFrom = o, r && (o.preserveOpacity = !0), o.snapshot && (i.snapshot = o.snapshot, i.snapshot.latestValues = o.animationValues || o.latestValues), i.root?.isUpdating && (i.isLayoutDirty = !0)), i.options.crossfade === !1 && o.hide();
    }
  }
  exitAnimationComplete() {
    this.members.forEach((i) => {
      i.options.onExitComplete?.(), i.resumingFrom?.options.onExitComplete?.();
    });
  }
  scheduleRender() {
    this.members.forEach((i) => i.instance && i.scheduleRender(!1));
  }
  removeLeadSnapshot() {
    this.lead?.snapshot && (this.lead.snapshot = void 0);
  }
}
function A1(n, i) {
  return i.max === i.min ? 0 : n / (i.max - i.min) * 100;
}
const mo = {
  correct: (n, i) => {
    if (!i.target)
      return n;
    if (typeof n == "string")
      if (mt.test(n))
        n = parseFloat(n);
      else
        return n;
    const r = A1(n, i.target.x), o = A1(n, i.target.y);
    return `${r}% ${o}%`;
  }
}, m3 = {
  correct: (n, { treeScale: i, projectionDelta: r }) => {
    const o = n, u = xn.parse(n);
    if (u.length > 5)
      return o;
    const f = xn.createTransformer(n), d = typeof u[0] != "number" ? 1 : 0, h = r.x.scale * i.x, y = r.y.scale * i.y;
    u[0 + d] /= h, u[1 + d] /= y;
    const g = Xt(h, y, 0.5);
    return typeof u[2 + d] == "number" && (u[2 + d] /= g), typeof u[3 + d] == "number" && (u[3 + d] /= g), f(u);
  }
}, p3 = {
  borderRadius: /* @__PURE__ */ Object.assign({}, mo, {
    applyTo: /* @__PURE__ */ cc.slice()
  }),
  borderTopLeftRadius: mo,
  borderTopRightRadius: mo,
  borderBottomLeftRadius: mo,
  borderBottomRightRadius: mo,
  boxShadow: m3
};
function g3(n, i, r) {
  let o = "";
  const u = n.x.translate / i.x, f = n.y.translate / i.y, d = r?.z || 0;
  if ((u || f || d) && (o = `translate3d(${u}px, ${f}px, ${d}px) `), (i.x !== 1 || i.y !== 1) && (o += `scale(${1 / i.x}, ${1 / i.y}) `), r) {
    const { transformPerspective: g } = r;
    g && (o = `perspective(${g}px) ${o}`);
    for (let v = 0; v < ls.length; v++) {
      const m = ls[v], b = r[m];
      b && (o += `${m}(${b}deg) `), !v && r.pathRotation && (o += `rotate(${r.pathRotation}deg) `);
    }
  }
  const h = n.x.scale * i.x, y = n.y.scale * i.y;
  return (h !== 1 || y !== 1) && (o += `scale(${h}, ${y})`), o || "none";
}
function _n(n) {
  return [n("x"), n("y")];
}
const y3 = (n, i) => n.depth - i.depth;
class v3 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(i) {
    Om(this.children, i), this.isDirty = !0;
  }
  remove(i) {
    Ha(this.children, i), this.isDirty = !0;
  }
  forEach(i) {
    this.isDirty && this.children.sort(y3), this.isDirty = !1, this.children.forEach(i);
  }
}
const Ou = {
  /**
   * Global flag as to whether the tree has animated since the last time
   * we resized the window
   */
  hasAnimatedSinceResize: !0,
  /**
   * We set this to true once, on the first update. Any nodes added to the tree beyond that
   * update will be given a `data-projection-id` attribute.
   */
  hasEverUpdated: !1
}, C1 = ["z", "skew", "skewZ"], b3 = 1e3;
let S3 = 0;
function w1(n, i, r, o) {
  const { latestValues: u } = i;
  u[n] && (r[n] = u[n], i.setStaticValue(n, 0), o && (o[n] = 0));
}
const Th = (n) => n.instance && Ga.get(n.instance)?.demote() && n.resetSkewAndRotation();
function aT(n) {
  if (n.hasCheckedOptimisedAppear = !0, n.root === n)
    return;
  const { visualElement: i } = n.options;
  if (!i)
    return;
  const r = kx(i);
  if (window.MotionHasOptimisedAnimation(r, "transform")) {
    const { layout: u, layoutId: f } = n.options;
    window.MotionCancelOptimisedAnimation(r, "transform", Lt, !(u || f));
  }
  const { parent: o } = n;
  o && !o.hasCheckedOptimisedAppear && aT(o);
}
function rT(n) {
  if (n)
    return n.options.allowProjection !== !1 ? n.projection : rT(n.parent);
}
function sT({ attachResizeListener: n, defaultParent: i, measureScroll: r, checkIsScrollRoot: o, resetTransform: u }) {
  return Object.assign(vo, {
    ...p3,
    ...vo
  }), class {
    /**
     * Create the projection node of a `motion` component's VisualElement,
     * from its props. This runs while the component renders, before its
     * children. It's here rather than in the component so React
     * bundles only include it with the features that supply a
     * ProjectionNode. Vanilla bundles that use the projection node
     * (drag(), animateLayout()) include it too, as a class static
     * can't be tree-shaken.
     */
    static create(d, h, y) {
      const { layoutId: g, layout: v, drag: m, dragConstraints: b, layoutScroll: T, layoutRoot: w, layoutAnchor: A, layoutCrossfade: C } = h, O = d.projection = new this(d.latestValues, h["data-framer-portal-id"] ? void 0 : rT(d.parent));
      O.setOptions({
        layoutId: g,
        layout: v,
        alwaysMeasureLayout: !!m || b && QM(b),
        visualElement: d,
        /**
         * TODO: Update options in an effect. This could be tricky as it'll be too late
         * to update by the time layout animations run.
         * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
         * ensuring it gets called if there's no potential layout animations.
         *
         */
        animationType: typeof v == "string" ? v : "both",
        initialPromotionConfig: y,
        crossfade: C,
        layoutScroll: T,
        layoutRoot: w,
        layoutAnchor: A
      });
      const M = O.getStack()?.lead;
      M && !O.root.isUpdateBlocked() && (M.willUpdate(), M.scheduleCheckAfterUnmount());
    }
    constructor(d = {}, h = i?.()) {
      this.id = S3++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(E3), this.nodes.forEach(_3), this.nodes.forEach(N3), this.nodes.forEach(A3);
      }, this.resolvedRelativeTargetAt = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = d, this.root = h ? h.root || h : this, this.path = h ? [...h.path, h] : [], this.parent = h, this.depth = h ? h.depth + 1 : 0;
      for (let y = 0; y < this.path.length; y++)
        this.path[y].shouldResetTransform = !0;
      this.root === this && (this.nodes = new v3());
    }
    addEventListener(d, h) {
      return this.eventHandlers.has(d) || this.eventHandlers.set(d, new Pu()), this.eventHandlers.get(d).add(h);
    }
    notifyListeners(d, ...h) {
      this.eventHandlers.get(d)?.notify(...h);
    }
    hasListeners(d) {
      return this.eventHandlers.has(d);
    }
    /**
     * Lifecycles
     */
    mount(d) {
      if (this.instance)
        return;
      this.isSVG = hs(d) && !JM(d), this.instance = d;
      const { layoutId: h, layout: y, visualElement: g } = this.options;
      if (g && !g.current && g.mount(d), this.root.nodes.add(this), this.parent?.children.add(this), this.root.hasTreeAnimated && (y || h) && (this.isLayoutDirty = !0), n) {
        let v, m = 0;
        const b = () => this.root.updateBlockedByResize = !1;
        Lt.read(() => {
          m = window.innerWidth;
        }), n(d, () => {
          const T = window.innerWidth;
          T !== m && (m = T, this.root.updateBlockedByResize = !0, v?.(), v = ZM(b, 250), Ou.hasAnimatedSinceResize && (Ou.hasAnimatedSinceResize = !1, this.nodes.forEach(M1)));
        });
      }
      h && this.root.registerSharedNode(h, this), this.addLayoutListener();
    }
    /**
     * Only register the layout animation handler if this node requires
     * layout animation. This is called on mount, and again whenever options
     * change, as `layout` or `layoutId` may be enabled after mount.
     */
    addLayoutListener() {
      const { layoutId: d, layout: h, visualElement: y, animate: g } = this.options;
      !this.instance || this.hasLayoutListener || g === !1 || !y || !(d || h) || (this.hasLayoutListener = !0, this.addEventListener("didUpdate", ({ delta: v, hasLayoutChanged: m, hasRelativeLayoutChanged: b, layout: T }) => {
        if (this.isAnimationBlocked) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const w = this.options.transition || y.getDefaultTransition() || L3, { onLayoutAnimationStart: A, onLayoutAnimationComplete: C } = y.getProps(), O = !this.targetLayout || !iT(this.targetLayout, T), M = !m && b;
        if (this.options.layoutRoot || this.resumeFrom || M || m && (O || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const z = {
            ...lc(w, "layout"),
            onPlay: A,
            onComplete: C
          };
          (y.shouldReduceMotion || this.options.layoutRoot) && (z.delay = 0, z.type = !1), this.startAnimation(z), this.setAnimationOrigin(v, M, z.path);
        } else
          m || M1(this), this.isLead() && this.options.onExitComplete?.();
        this.targetLayout = T;
      }));
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this), this.getStack()?.remove(this), this.parent?.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), this.hasLayoutListener = !1, ei(this.updateProjection);
    }
    // only on the root
    blockUpdate() {
      this.updateManuallyBlocked = !0;
    }
    unblockUpdate() {
      this.updateManuallyBlocked = !1;
    }
    isUpdateBlocked() {
      return this.updateManuallyBlocked || this.updateBlockedByResize;
    }
    // Note: currently only running on root node
    startUpdate() {
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes?.forEach(z3), this.animationId++);
    }
    getTransformTemplate() {
      const { visualElement: d } = this.options;
      return d && d.getProps().transformTemplate;
    }
    willUpdate(d = !0) {
      if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
        this.options.onExitComplete?.();
        return;
      }
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && aT(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      Th(this), this.isLayoutDirty = !0;
      for (let v = 0; v < this.path.length; v++) {
        const m = this.path[v];
        m.shouldResetTransform = !0, Th(m), (typeof m.latestValues.x == "string" || typeof m.latestValues.y == "string") && (m.isLayoutDirty = !0), m.updateScroll("snapshot"), m.options.layoutRoot && m.willUpdate(!1), m.isAnimationBlocked && (m.dragSnapshot || (m.dragSnapshot = m.measure()), this.dragAncestor = m);
      }
      const { layoutId: h, layout: y } = this.options;
      if (h === void 0 && !y)
        return;
      const g = this.getTransformTemplate();
      this.prevTransformTemplateValue = g ? g(this.latestValues, "") : void 0, this.updateSnapshot(), d && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const y = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), y && this.nodes.forEach(w3), this.nodes.forEach(D1);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(R1);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(R3), this.nodes.forEach(M3), this.nodes.forEach(O3), this.nodes.forEach(x3), this.nodes.forEach(T3)) : this.nodes.forEach(R1), this.clearAllSnapshots();
      const h = $t.now();
      be.delta = ii(0, 1e3 / 60, h - be.timestamp), be.timestamp = h, be.isProcessing = !0, ph.update.process(be), ph.preRender.process(be), ph.render.process(be), be.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Oo.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(C3), this.sharedNodes.forEach((d, h) => d.members.length ? d.removeLeadSnapshot() : this.sharedNodes.delete(h));
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, Lt.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      Lt.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Ke(this.snapshot.measuredBox.x) && !Ke(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let y = 0; y < this.path.length; y++)
          this.path[y].updateScroll();
      const d = this.layout;
      this.layout = this.measure(!1), this.layoutCorrected || (this.layoutCorrected = ve()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
      const { visualElement: h } = this.options;
      h?.notify("LayoutMeasure", this.layout.layoutBox, d?.layoutBox);
    }
    updateScroll(d = "measure") {
      const { scroll: h, instance: y } = this, { animationId: g } = this.root;
      if (this.options.layoutScroll && y && !(h && h.animationId === g && h.phase === d)) {
        const v = o(y);
        this.scroll = {
          animationId: g,
          phase: d,
          isRoot: v,
          offset: r(y),
          wasRoot: h ? h.isRoot : v
        };
      }
    }
    resetTransform() {
      if (!u)
        return;
      const d = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout;
      d && Th(this);
      const h = this.projectionDelta && !nT(this.projectionDelta), y = this.getTransformTemplate(), g = y ? y(this.latestValues, "") : void 0, v = g !== this.prevTransformTemplateValue;
      d && this.instance && (h || Va(this.latestValues) || v) && (u(this.instance, g), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(d = !0) {
      const h = this.measurePageBox();
      let y = this.removeElementScroll(h);
      return d && (y = this.removeTransform(y)), f3(y), {
        animationId: this.root.animationId,
        measuredBox: h,
        layoutBox: y,
        latestValues: {},
        source: this.id
      };
    }
    measurePageBox() {
      const { visualElement: d } = this.options;
      if (!d)
        return ve();
      const h = d.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(B3))) {
        const { scroll: g } = this.root;
        g && (Nn(h.x, g.offset.x), Nn(h.y, g.offset.y));
      }
      return h;
    }
    removeElementScroll(d) {
      const h = ve();
      if (Mn(h, d), this.scroll?.wasRoot)
        return h;
      for (let y = 0; y < this.path.length; y++) {
        const g = this.path[y], { scroll: v, options: m } = g;
        g !== this.root && v && m.layoutScroll && (v.wasRoot && Mn(h, d), Nn(h.x, v.offset.x), Nn(h.y, v.offset.y));
      }
      return h;
    }
    applyTransform(d, h = !1, y, g, v = 0) {
      const m = y || ve();
      Mn(m, d);
      for (let b = v; b < this.path.length; b++) {
        const T = this.path[b];
        !h && T.options.layoutScroll && T.scroll && T !== T.root && (Nn(m.x, -T.scroll.offset.x), Nn(m.y, -T.scroll.offset.y)), Va(T.latestValues) && Ru(m, T.latestValues, T.layout?.layoutBox);
      }
      return !g && Va(this.latestValues) && Ru(m, this.latestValues, this.layout?.layoutBox), m;
    }
    removeTransform(d) {
      const h = ve();
      Mn(h, d);
      for (let y = 0; y < this.path.length; y++) {
        const g = this.path[y];
        if (!Va(g.latestValues))
          continue;
        let v;
        g.instance && (rm(g.latestValues) && g.updateSnapshot(), v = ve(), Mn(v, g.measurePageBox())), h1(h, g.latestValues, g.snapshot?.layoutBox, v);
      }
      return Va(this.latestValues) && h1(h, this.latestValues), h;
    }
    setTargetDelta(d) {
      this.targetDelta = d, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0;
    }
    setOptions(d) {
      this.options = {
        ...this.options,
        ...d,
        crossfade: d.crossfade !== void 0 ? d.crossfade : !0
      }, this.addLayoutListener();
    }
    clearMeasurements() {
      this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1;
    }
    forceRelativeParentToResolveTarget() {
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== be.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(d = !1) {
      const h = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = h.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = h.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = h.isSharedProjectionDirty);
      const y = !!this.resumingFrom || this !== h;
      if (!(d || y && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: v, layoutId: m } = this.options;
      if (!this.layout || !(v || m))
        return;
      this.resolvedRelativeTargetAt = be.timestamp;
      const b = this.getClosestProjectingParent();
      !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && b && b.layout ? this.createRelativeTarget(b, this.layout.layoutBox, b.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ve(), this.targetWithTransforms = ve()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), o3(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target, !0) : Mn(this.target, this.layout.layoutBox), $x(this.target, this.targetDelta)) : Mn(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && b && (!b.resumingFrom == !this.resumingFrom || /**
       * Shared layout animations within a layoutRoot
       * animate relative to it.
       */
      b.options.layoutRoot && !b.resumingFrom) && !b.options.layoutScroll && b.target && this.animationProgress !== 1 ? this.createRelativeTarget(b, this.target, b.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || rm(this.parent.latestValues) || Jx(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(d, h, y) {
      this.relativeParent = d, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ve(), this.relativeTargetOrigin = ve(), Fu(this.relativeTargetOrigin, h, y, this.options.layoutAnchor || void 0), Mn(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const d = this.getLead(), h = !!this.resumingFrom || this !== d;
      let y = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (y = !1), h && (this.isSharedProjectionDirty || this.isTransformDirty) && (y = !1), this.resolvedRelativeTargetAt === be.timestamp && (y = !1), y)
        return;
      const { layout: g, layoutId: v } = this.options;
      if (this.isTreeAnimating = !!(this.parent?.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(g || v))
        return;
      Mn(this.layoutCorrected, this.layout.layoutBox);
      const m = this.treeScale.x, b = this.treeScale.y;
      PM(this.layoutCorrected, this.treeScale, this.path, h && (d.relativeTarget && !d.relativeParent.resumingFrom ? d.relativeParent : !0)), d.layout && !d.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (d.target = d.layout.layoutBox, d.targetWithTransforms = ve());
      const { target: T } = d;
      if (!T) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (o1(this.prevProjectionDelta.x, this.projectionDelta.x), o1(this.prevProjectionDelta.y, this.projectionDelta.y)), Ku(this.projectionDelta, this.layoutCorrected, T, this.latestValues), (this.treeScale.x !== m || this.treeScale.y !== b || !E1(this.projectionDelta.x, this.prevProjectionDelta.x) || !E1(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", T));
    }
    hide() {
      this.isVisible = !1;
    }
    show() {
      this.isVisible = !0;
    }
    scheduleRender(d = !0) {
      this.options.visualElement?.scheduleRender(), d && this.getStack()?.scheduleRender(), this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0);
    }
    createProjectionDeltas() {
      this.prevProjectionDelta = $r(), this.projectionDelta = $r(), this.projectionDeltaWithTransform = $r();
    }
    setAnimationOrigin(d, h = !1, y) {
      const g = this.snapshot, v = g ? g.latestValues : {}, m = { ...this.latestValues }, b = $r();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !h;
      const T = ve(), w = g?.source !== this.layout?.source, A = this.getStack(), C = !A || A.members.length <= 1, O = !!(w && !C && this.options.crossfade === !0 && !this.path.some(V3));
      this.animationProgress = 0;
      let M;
      const z = y?.interpolateProjection(d);
      this.mixTargetDelta = (H) => {
        const I = H / 1e3, K = z?.(I);
        O1(b.x, d.x, I), O1(b.y, d.y, I), K && (b.x.translate = K.x, b.y.translate = K.y), this.setTargetDelta(b), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Fu(T, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), j3(this.relativeTarget, this.relativeTargetOrigin, T, I), M && d3(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = ve()), Mn(M, this.relativeTarget)), w && (this.animationValues = m, WM(m, v, this.latestValues, I, O, C)), K?.rotate !== void 0 && (this.animationValues || (this.animationValues = m), this.animationValues.pathRotation = K.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = I;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(d) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (ei(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = Lt.update(() => {
        Ou.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = ni(0)), this.motionValue.jump(0, !1), this.currentAnimation = cp(this.motionValue, [0, 1e3], {
          ...d,
          velocity: 0,
          isSync: !0,
          onUpdate: (h) => {
            this.mixTargetDelta(h), d.onUpdate && d.onUpdate(h);
          },
          onComplete: () => {
            d.onComplete && d.onComplete(), this.completeAnimation();
          }
        }), lR(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const d = this.getStack();
      d && d.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta?.(b3), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const d = this.getLead(), { targetWithTransforms: h, layout: y, latestValues: g } = d;
      let { target: v } = d;
      if (!(!h || !v || !y)) {
        if (this !== d && this.layout && y && oT(this.options.animationType, this.layout.layoutBox, y.layoutBox)) {
          const { layoutBox: m } = this.layout, b = v;
          v = this.target || ve(), N1(v.x, b.x, m.x), N1(v.y, b.y, m.y);
        }
        Mn(h, v), Ru(h, g), Ku(this.projectionDeltaWithTransform, this.layoutCorrected, h, g);
      }
    }
    registerSharedNode(d, h) {
      this.sharedNodes.has(d) || this.sharedNodes.set(d, new h3()), this.sharedNodes.get(d).add(h);
      const g = h.options.initialPromotionConfig;
      h.promote({
        transition: g?.transition,
        preserveFollowOpacity: g?.shouldPreserveFollowOpacity ? g.shouldPreserveFollowOpacity(h) : void 0
      });
    }
    isLead() {
      const d = this.getStack();
      return d ? d.lead === this : !0;
    }
    getLead() {
      const { layoutId: d } = this.options;
      return d ? this.getStack()?.lead || this : this;
    }
    getPrevLead() {
      const { layoutId: d } = this.options;
      return d ? this.getStack()?.prevLead : void 0;
    }
    getStack() {
      const { layoutId: d } = this.options;
      if (d)
        return this.root.sharedNodes.get(d);
    }
    promote({ needsReset: d, transition: h, preserveFollowOpacity: y } = {}) {
      this.getStack()?.promote(this, y), d && (this.projectionDelta = void 0, this.needsReset = !0), h && this.setOptions({ transition: h });
    }
    relegate() {
      return this.getStack()?.relegate(this) || !1;
    }
    resetSkewAndRotation() {
      const { visualElement: d } = this.options;
      if (!d)
        return;
      const { latestValues: h } = d;
      if (!Qx(h))
        return;
      const y = {};
      for (let g = 0; g < C1.length; g++)
        w1(C1[g], d, y, this.animationValues);
      for (let g = 0; g < ls.length; g++)
        w1(ls[g], d, y, this.animationValues);
      d.render();
      for (const g in y)
        d.setStaticValue(g, y[g]), this.animationValues && (this.animationValues[g] = y[g]);
      d.scheduleRender();
    }
    applyProjectionStyles(d, h) {
      if (!this.instance || this.isSVG)
        return;
      const y = this.getLead();
      if (!this.isVisible && y !== this) {
        d.visibility = "hidden";
        return;
      }
      const g = this.getTransformTemplate();
      if (this.needsReset) {
        this.needsReset = !1, d.visibility = "", d.opacity = "", d.pointerEvents = Mu(h?.pointerEvents) || "", d.transform = g ? g(this.latestValues, "") : "none";
        return;
      }
      if (!this.projectionDelta || !this.layout || !y.target) {
        (this.options.layoutId || this.needsShow) && (this.needsShow = !1, d.visibility = "", d.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, d.pointerEvents = Mu(h?.pointerEvents) || ""), this.hasProjected && !Va(this.latestValues) && (d.transform = g ? g({}, "") : "none", this.hasProjected = !1);
        return;
      }
      d.visibility = "";
      const v = y.animationValues || y.latestValues;
      this.applyTransformsToTarget();
      let m = g3(this.projectionDeltaWithTransform, this.treeScale, v);
      g && (m = g(v, m)), d.transform = m;
      const { x: b, y: T } = this.projectionDelta;
      d.transformOrigin = `${b.origin * 100}% ${T.origin * 100}% 0`, y.animationValues ? d.opacity = y === this ? v.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : v.opacityExit : d.opacity = y === this ? v.opacity !== void 0 ? v.opacity : "" : v.opacityExit !== void 0 ? v.opacityExit : 0;
      for (const w in vo) {
        if (v[w] === void 0)
          continue;
        const { correct: A, applyTo: C, isCSSVariable: O } = vo[w], M = m === "none" ? v[w] : A(v[w], y);
        if (C) {
          const z = C.length;
          for (let H = 0; H < z; H++)
            d[C[H]] = M;
        } else
          O ? this.options.visualElement.renderState.vars[w] = M : d[w] = M;
      }
      this.options.layoutId && (d.pointerEvents = y === this ? Mu(h?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = this.dragSnapshot = this.dragAncestor = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((d) => d.currentAnimation?.stop()), this.root.nodes.forEach(D1), this.root.sharedNodes.clear();
    }
  };
}
function x3(n) {
  n.updateLayout(), D3(n);
}
function T3(n) {
  const i = n.resumeFrom?.snapshot || n.snapshot;
  if (n.isLead() && n.layout && i && n.hasListeners("didUpdate")) {
    const { layoutBox: r, measuredBox: o } = n.layout, { animationType: u } = n.options, f = i.source !== n.layout.source, d = (T, w) => {
      if (u === "size")
        _n((A) => {
          const C = Ke(T[A]);
          T[A].min = w[A].min, T[A].max = T[A].min + C;
        });
      else if (u === "x" || u === "y") {
        const A = u === "x" ? "y" : "x";
        om(T[A], w[A]);
      } else oT(u, i.layoutBox, r) && _n((A) => {
        const C = Ke(w[A]);
        T[A].max = T[A].min + C, n.relativeTarget && !n.currentAnimation && (n.isProjectionDirty = !0, n.relativeTarget[A].max = n.relativeTarget[A].min + C);
      });
    }, h = f ? i.measuredBox : i.layoutBox;
    d(h, r);
    const y = $r();
    Ku(y, r, i.layoutBox);
    const g = $r();
    Ku(g, f ? n.applyTransform(o, !0) : r, h);
    const v = !nT(y);
    let m = !1;
    const b = n.getClosestProjectingParent();
    if ((!f || b?.options.layoutRoot && n.resumeFrom?.path.includes(b)) && b && !b.resumeFrom) {
      const { snapshot: T, layout: w } = b;
      if (T && w) {
        const A = n.options.layoutAnchor || void 0, C = ve();
        Fu(C, f ? n.resumeFrom.applyTransform(i.layoutBox, !0, void 0, !0, b.depth + 1) : i.layoutBox, T.layoutBox, A);
        const O = ve();
        Fu(O, r, w.layoutBox, A), f && d(C, O), iT(C, O) || (m = !0), b.options.layoutRoot && (n.relativeTarget = O, n.relativeTargetOrigin = C, n.relativeParent = b);
      }
    }
    n.notifyListeners("didUpdate", {
      layout: r,
      snapshot: i,
      delta: g,
      layoutDelta: y,
      hasLayoutChanged: v,
      hasRelativeLayoutChanged: m
    });
  } else n.isLead() && n.options.onExitComplete?.();
  n.options.transition = void 0;
}
function E3(n) {
  n.parent && (n.isProjecting() || (n.isProjectionDirty = n.parent.isProjectionDirty), n.isSharedProjectionDirty || (n.isSharedProjectionDirty = !!(n.isProjectionDirty || n.parent.isProjectionDirty || n.parent.isSharedProjectionDirty)), n.isTransformDirty || (n.isTransformDirty = n.parent.isTransformDirty));
}
function A3(n) {
  n.isProjectionDirty = n.isSharedProjectionDirty = n.isTransformDirty = !1;
}
function C3(n) {
  n.clearSnapshot();
}
function D1(n) {
  n.clearMeasurements();
}
function w3(n) {
  n.isLayoutDirty = !0, n.updateLayout();
}
function R1(n) {
  n.isLayoutDirty = !1;
}
function D3(n) {
  const { snapshot: i, dragAncestor: r } = n, o = r?.isAnimationBlocked && r.layout;
  if (!i || !o || n.resumeFrom || n.isAnimationBlocked)
    return;
  const u = r.dragSnapshot;
  _n((f) => Nn(i.layoutBox[f], o.layoutBox[f].min - u.layoutBox[f].min));
}
function R3(n) {
  n.isAnimationBlocked && n.layout && !n.isLayoutDirty && (n.snapshot = n.dragSnapshot || n.layout, n.isLayoutDirty = !0);
}
function M3(n) {
  n.relativeTarget && n.relativeParent?.isLayoutDirty && (n.currentAnimation ? n.isLayoutDirty = !0 : (n.targetDelta = void 0, n.removeRelativeTarget()));
}
function O3(n) {
  const { visualElement: i } = n.options;
  i?.getProps().onBeforeLayoutMeasure && i.notify("BeforeLayoutMeasure"), n.resetTransform();
}
function M1(n) {
  n.finishAnimation(), n.targetDelta = n.relativeTarget = n.target = void 0, n.isProjectionDirty = !0;
}
function _3(n) {
  n.resolveTargetDelta();
}
function N3(n) {
  n.calcProjection();
}
function z3(n) {
  n.resetSkewAndRotation();
}
function O1(n, i, r) {
  n.translate = Xt(i.translate, 0, r), n.scale = Xt(i.scale, 1, r), n.origin = i.origin, n.originPoint = i.originPoint;
}
function _1(n, i, r, o) {
  n.min = Xt(i.min, r.min, o), n.max = Xt(i.max, r.max, o);
}
function j3(n, i, r, o) {
  _1(n.x, i.x, r.x, o), _1(n.y, i.y, r.y, o);
}
function V3(n) {
  return n.animationValues?.opacityExit !== void 0;
}
const L3 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
};
function N1(n, i, r) {
  n.max = Ke(r) + (n.min = i.min);
}
function oT(n, i, r) {
  return n === "position" || n === "preserve-aspect" && !s3(T1(i), T1(r), 0.2);
}
function B3(n) {
  return n !== n.root && n.scroll?.wasRoot;
}
function qa(n, i, r, o = { passive: !0 }) {
  return n.addEventListener(i, r, o), () => n.removeEventListener(i, r, o);
}
const U3 = /* @__PURE__ */ sT({
  attachResizeListener: (n, i) => qa(n, "resize", i),
  measureScroll: qM,
  checkIsScrollRoot: () => !0
}), _u = {
  current: void 0
}, lT = /* @__PURE__ */ sT({
  measureScroll: (n) => ({
    x: n.scrollLeft,
    y: n.scrollTop
  }),
  defaultParent: () => {
    if (!_u.current) {
      const n = new U3({});
      n.mount(window), n.setOptions({ layoutScroll: !0 }), _u.current = n;
    }
    return _u.current;
  },
  resetTransform: (n, i) => {
    n.style.transform = i !== void 0 ? i : "none";
  },
  checkIsScrollRoot: (n) => window.getComputedStyle(n).position === "fixed"
}), uT = /* @__PURE__ */ new WeakMap();
function dc(n) {
  return n !== null && typeof n == "object" && typeof n.start == "function";
}
function _o(n) {
  return typeof n == "string" || Array.isArray(n);
}
const hc = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], z1 = /* @__PURE__ */ ["initial"].concat(hc);
function mc(n) {
  if (dc(n.animate))
    return !0;
  for (let i = 0; i < z1.length; i++)
    if (_o(n[z1[i]]))
      return !0;
  return !1;
}
function cT(n) {
  return !!(mc(n) || n.variants);
}
function k3(n, i, r) {
  for (const o in i) {
    const u = i[o], f = r[o];
    if (le(u))
      n.addValue(o, u);
    else if (le(f))
      n.addValue(o, ni(u, { owner: n }));
    else if (f !== u)
      if (n.hasValue(o)) {
        const d = n.getValue(o);
        d.liveStyle === !0 ? d.jump(u) : d.hasAnimated || d.set(u);
      } else {
        const d = n.getStaticValue(o);
        n.addValue(o, ni(d !== void 0 ? d : u, { owner: n }));
      }
  }
  for (const o in r)
    i[o] === void 0 && n.removeValue(o);
  return i;
}
const Zu = { current: null }, fp = { current: !1 }, H3 = typeof window < "u";
function fT() {
  if (fp.current = !0, !!H3)
    if (window.matchMedia) {
      const n = window.matchMedia("(prefers-reduced-motion)"), i = () => Zu.current = n.matches;
      n.addEventListener("change", i), i();
    } else
      Zu.current = !1;
}
const j1 = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Qu = {};
function dT(n) {
  Qu = n;
}
function P3() {
  return Qu;
}
class G3 {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(i, r, o) {
    return {};
  }
  constructor({ parent: i, props: r, presenceContext: o, reducedMotionConfig: u, skipAnimations: f, blockInitialAnimation: d, visualState: h }, y = {}) {
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Zm, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const T = $t.now();
      this.renderScheduledAt < T && (this.renderScheduledAt = T, Lt.render(this.render, !1, !0));
    };
    const { latestValues: g, renderState: v } = h;
    this.latestValues = g, this.baseTarget = { ...g }, this.initialValues = r.initial ? { ...g } : {}, this.renderState = v, this.parent = i, this.props = r, this.presenceContext = o, this.depth = i ? i.depth + 1 : 0, this.reducedMotionConfig = u, this.skipAnimationsConfig = f, this.options = y, this.blockInitialAnimation = !!d, this.isControllingVariants = mc(r), this.isVariantNode = cT(r), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(i && i.current);
    const { willChange: m, ...b } = this.scrapeMotionValuesFromProps(r, {}, this);
    for (const T in b) {
      const w = b[T];
      g[T] !== void 0 && le(w) && w.set(g[T]);
    }
  }
  mount(i) {
    const r = this.presenceContext;
    if (this.hasBeenMounted && r?.isPresent !== !1 && !r?.keepValuesOnRemount)
      for (const o in this.initialValues)
        this.values.get(o)?.jump(this.initialValues[o]), this.latestValues[o] = this.initialValues[o];
    if (this.current = i, uT.set(i, this), this.projection?.instance || this.projection?.mount(i), this.isVariantNode && !this.isControllingVariants) {
      let o = this;
      do
        o = o.props.inherit !== !1 && o.parent;
      while (o && !o.isVariantNode);
      if (o) {
        const { variantChildren: u } = o;
        u.add(this), this.removeFromVariantTree = () => u.delete(this);
      }
    }
    this.values.forEach((o, u) => this.bindToMotionValue(u, o)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (fp.current || fT(), this.shouldReduceMotion = Zu.current), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection?.unmount(), ei(this.notifyUpdate), ei(this.render), this.valueSubscriptions.forEach((i) => i()), this.valueSubscriptions.clear(), this.removeFromVariantTree?.(), this.parent?.removeChild(this);
    for (const i in this.events)
      this.events[i].clear();
    for (const i in this.features) {
      const r = this.features[i];
      r && (r.unmount(), r.isMounted = !1);
    }
    this.current = null;
  }
  addChild(i) {
    this.children.add(i), (this.enteringChildren || (this.enteringChildren = /* @__PURE__ */ new Set())).add(i);
  }
  removeChild(i) {
    this.children.delete(i), this.enteringChildren?.delete(i);
  }
  bindToMotionValue(i, r) {
    if (this.valueSubscriptions.get(i)?.(), r.accelerate && em.has(i) && this.current instanceof HTMLElement) {
      const { factory: d, keyframes: h, times: y, ease: g, duration: v } = r.accelerate, m = new $m({
        element: this.current,
        name: i,
        keyframes: h,
        times: y,
        ease: g,
        duration: /* @__PURE__ */ He(v)
      }), b = d(m);
      this.valueSubscriptions.set(i, () => {
        b(), m.cancel();
      });
      return;
    }
    const o = un.has(i);
    o && this.onBindTransform && this.onBindTransform();
    const u = r.on("change", (d) => {
      this.latestValues[i] = d, this.props.onUpdate && Lt.preRender(this.notifyUpdate), o && (this.projection && (this.projection.isTransformDirty = !0), Ga.get(this.current)?.check()), this.scheduleRender();
    });
    let f;
    typeof window < "u" && window.MotionCheckAppearSync && (f = window.MotionCheckAppearSync(this, i, r)), this.valueSubscriptions.set(i, () => {
      u(), f?.();
    });
  }
  sortNodePosition(i) {
    return !this.current || !i.current || !this.sortInstanceNodePosition || this.type !== i.type ? 0 : this.sortInstanceNodePosition(this.current, i.current);
  }
  updateFeatures() {
    let i = "animation";
    for (i in Qu) {
      const r = Qu[i];
      if (!r)
        continue;
      const { isEnabled: o, Feature: u } = r;
      if (!this.features[i] && u && o(this.props) && (this.features[i] = new u(this)), this.features[i]) {
        const f = this.features[i];
        f.isMounted ? f.update() : (f.mount(), f.isMounted = !0);
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  /**
   * Measure the current viewport box with or without transforms.
   * Only measures axis-aligned boxes, rotate and skew must be manually
   * removed with a re-render to work.
   */
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ve();
  }
  getStaticValue(i) {
    return this.latestValues[i];
  }
  setStaticValue(i, r) {
    this.latestValues[i] = r;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(i, r) {
    const { transformTemplate: o, onUpdate: u } = this.props;
    (i.transformTemplate || o) && this.scheduleRender(), (i.transformTemplate && !o || i.onUpdate && !u) && Ga.get(this.current)?.demote(), this.prevProps = this.props, this.props = i, this.prevPresenceContext = this.presenceContext, this.presenceContext = r;
    for (let f = 0; f < j1.length; f++) {
      const d = j1[f];
      this.propEventSubscriptions[d]?.(), delete this.propEventSubscriptions[d];
      const h = "on" + d, y = i[h];
      y && (this.propEventSubscriptions[d] = this.on(d, y));
    }
    this.prevMotionValues = k3(this, this.scrapeMotionValuesFromProps(i, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue?.();
  }
  getProps() {
    return this.props;
  }
  /**
   * Returns the variant definition with a given name.
   */
  getVariant(i) {
    return this.props.variants?.[i];
  }
  /**
   * Returns the defined default transition on this component.
   */
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(i, r) {
    const o = this.values.get(i);
    if (r !== o) {
      o && this.removeValue(i), this.bindToMotionValue(i, r), this.values.set(i, r);
      const u = r.get();
      u !== void 0 && (this.latestValues[i] = u);
    }
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(i) {
    this.values.delete(i), this.valueSubscriptions.get(i)?.(), this.valueSubscriptions.delete(i), delete this.latestValues[i], this.removeValueFromRenderState(i, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(i) {
    return this.values.has(i);
  }
  getValue(i, r) {
    let o = this.props.values?.[i];
    return o || (o = this.values.get(i), o === void 0 && r !== void 0 && (o = ni(r ?? this.getDefaultValue?.(i), {
      owner: this
    }), this.addValue(i, o)), o);
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(i, r) {
    let o = this.latestValues[i] !== void 0 || !this.current ? this.latestValues[i] : this.getBaseTargetFromProps(this.props, i) ?? this.readValueFromInstance(this.current, i, this.options);
    return o != null && (typeof o == "string" && (_m(o) || zm(o)) ? o = parseFloat(o) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof o != "number" && !xn.test(o) && xn.test(r) && (o = Km(i, r))
    ), this.setBaseTarget(i, le(o) ? o.get() : o)), le(o) ? o.get() : o;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(i, r) {
    this.baseTarget[i] = r;
  }
  on(i, r) {
    return (this.events[i] || (this.events[i] = new Pu())).add(r);
  }
  notify(i, ...r) {
    this.events[i]?.notify(...r);
  }
  scheduleRenderMicrotask() {
    Oo.render(this.render);
  }
}
class hT extends G3 {
  constructor() {
    super(...arguments), this.KeyframeResolver = Px;
  }
  sortInstanceNodePosition(i, r) {
    return i.compareDocumentPosition(r) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(i, r) {
    const o = i.style;
    return o ? o[r] : void 0;
  }
  removeValueFromRenderState(i, { vars: r, style: o }) {
    delete r[i], delete o[i];
  }
  handleChildMotionValue() {
    this.childSubscription && (this.childSubscription(), delete this.childSubscription);
    const { children: i } = this.props;
    le(i) && (this.childSubscription = i.on("change", (r) => {
      this.current && (this.current.textContent = `${r}`);
    }));
  }
}
function mT(n, { style: i, vars: r }, o, u) {
  const f = n.style;
  let d;
  for (d in i)
    f[d] = i[d];
  u?.applyProjectionStyles(f, o);
  for (d in r)
    f.setProperty(d, r[d]);
}
function pT(n, { layout: i, layoutId: r }) {
  return un.has(n) || n.startsWith("origin") || (i || r !== void 0) && (!!vo[n] || n === "opacity");
}
function dp(n, i, r) {
  const o = n.style, u = i?.style, f = {};
  if (!o)
    return f;
  for (const d in o)
    (le(o[d]) || u && le(u[d]) || pT(d, n) || r?.getValue(d)?.liveStyle !== void 0) && (f[d] = o[d]);
  return f;
}
function q3(n) {
  return window.getComputedStyle(n);
}
class Y3 extends hT {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = mT;
  }
  mount(i) {
    super.mount(i);
  }
  readValueFromInstance(i, r) {
    if (un.has(r))
      return this.projection?.isProjecting ? Do(r) : Cx(i, r);
    {
      const o = q3(i), u = (nx(r) ? o.getPropertyValue(r) : o[r]) || 0;
      return typeof u == "string" ? u.trim() : u;
    }
  }
  measureInstanceViewportBox(i, { transformPagePoint: r }) {
    return up(i, r);
  }
  build(i, r, o) {
    op(i, r, o.transformTemplate);
  }
  scrapeMotionValuesFromProps(i, r, o) {
    return dp(i, r, o);
  }
}
const hp = (n) => n.pointerType === "mouse" ? typeof n.button != "number" || n.button <= 0 : n.isPrimary !== !1;
function mp(n) {
  return {
    point: {
      x: n.pageX,
      y: n.pageY
    }
  };
}
const I3 = (n) => (i) => hp(i) && n(i, mp(i));
function xo(n, i, r, o) {
  return qa(n, i, I3(r), o);
}
const Nu = /* @__PURE__ */ new WeakMap();
let zu;
const gT = (n, i, r) => (o, u) => u && u[0] ? u[0][n + "Size"] : hs(o) && "getBBox" in o ? o.getBBox()[i] : o[r], X3 = /* @__PURE__ */ gT("inline", "width", "offsetWidth"), K3 = /* @__PURE__ */ gT("block", "height", "offsetHeight");
function F3({ target: n, borderBoxSize: i }) {
  Nu.get(n)?.forEach((r) => {
    r(n, {
      get width() {
        return X3(n, i);
      },
      get height() {
        return K3(n, i);
      }
    });
  });
}
function Z3(n) {
  n.forEach(F3);
}
function Q3() {
  typeof ResizeObserver > "u" || (zu = new ResizeObserver(Z3));
}
function J3(n, i) {
  zu || Q3();
  const r = fc(n);
  return r.forEach((o) => {
    let u = Nu.get(o);
    u || (u = /* @__PURE__ */ new Set(), Nu.set(o, u)), u.add(i), zu?.observe(o);
  }), () => {
    r.forEach((o) => {
      const u = Nu.get(o);
      u?.delete(i), u?.size || zu?.unobserve(o);
    });
  };
}
const ju = /* @__PURE__ */ new Set();
let Wr;
function $3() {
  Wr = () => {
    const n = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ju.forEach((i) => i(n));
  }, window.addEventListener("resize", Wr);
}
function W3(n) {
  return ju.add(n), Wr || $3(), () => {
    ju.delete(n), !ju.size && typeof Wr == "function" && (window.removeEventListener("resize", Wr), Wr = void 0);
  };
}
function V1(n, i) {
  return ip(typeof n == "function" ? W3(n) : J3(n, i));
}
const L1 = (n, i) => Math.abs(n - i);
function tO(n, i) {
  const r = L1(n.x, i.x), o = L1(n.y, i.y);
  return Math.sqrt(r ** 2 + o ** 2);
}
const B1 = /* @__PURE__ */ new Set(["auto", "scroll"]);
class yT {
  constructor(i, r, { transformPagePoint: o, contextWindow: u = window, dragSnapToOrigin: f = !1, distanceThreshold: d = 3, element: h } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.onElementScroll = (T) => {
      this.handleScroll(T.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.hasPendingMove = !1, this.lastRawMoveEventInfo && (this.lastMoveEventInfo = mu(this.lastRawMoveEventInfo, this.transformPagePoint));
      const T = Ah(this.lastMoveEventInfo, this.history), w = this.startEvent !== null, A = tO(T.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!w && !A)
        return;
      const { point: C } = T;
      this.history.push({ ...C, timestamp: $t.now() });
      const { onStart: O, onMove: M } = this.handlers;
      w || (O?.(this.lastMoveEvent, T), this.startEvent = this.lastMoveEvent), M?.(this.lastMoveEvent, T);
    }, this.handlePointerMove = (T, w) => {
      this.handleScroll(window), this.lastMoveEvent = T, this.lastRawMoveEventInfo = w, this.lastMoveEventInfo = mu(w, this.transformPagePoint), this.hasPendingMove = !0, Lt.update(this.updatePoint, !0);
    }, this.handlePointerUp = (T, w) => {
      this.hasPendingMove && this.updatePoint(), this.end();
      const { onEnd: A, onSessionEnd: C, resumeAnimation: O } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && O?.(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const M = Ah(T.type === "pointercancel" ? this.lastMoveEventInfo : mu(w, this.transformPagePoint), this.history);
      this.startEvent && A?.(T, M), C?.(T, M);
    }, !hp(i))
      return;
    this.dragSnapToOrigin = f, this.handlers = r, this.transformPagePoint = o, this.distanceThreshold = d, this.contextWindow = u || window;
    const y = mp(i), g = mu(y, this.transformPagePoint), { point: v } = g;
    this.history = [{ ...v, timestamp: $t.now() }];
    const { onSessionStart: m } = r;
    m && m(i, Ah(g, this.history));
    const b = { passive: !0, capture: !0 };
    this.removeListeners = os(xo(this.contextWindow, "pointermove", this.handlePointerMove, b), xo(this.contextWindow, "pointerup", this.handlePointerUp, b), xo(this.contextWindow, "pointercancel", this.handlePointerUp, b)), h && this.startScrollTracking(h);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(i) {
    let r = i.parentElement;
    for (; r; ) {
      const o = getComputedStyle(r);
      (B1.has(o.overflowX) || B1.has(o.overflowY)) && this.scrollPositions.set(r, Eh(r)), r = r.parentElement;
    }
    this.scrollPositions.set(window, Eh(window)), this.removeScrollListeners = os(
      // Capture listener catches element scroll events as they bubble
      qa(window, "scroll", this.onElementScroll, {
        capture: !0
      }),
      // Direct window scroll listener (window scroll doesn't bubble)
      qa(window, "scroll", this.onWindowScroll, {})
    );
  }
  /**
   * Handle scroll compensation during drag.
   *
   * For element scroll: adjusts history origin since pageX/pageY doesn't change.
   * For window scroll: adjusts lastMoveEventInfo since pageX/pageY would change.
   */
  handleScroll(i) {
    const r = this.scrollPositions.get(i);
    if (!r)
      return;
    const o = i === window, u = Eh(i), f = { x: u.x - r.x, y: u.y - r.y };
    f.x === 0 && f.y === 0 || (o ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += f.x, this.lastMoveEventInfo.point.y += f.y) : this.history.length > 0 && (this.history[0].x -= f.x, this.history[0].y -= f.y), this.scrollPositions.set(i, u), Lt.update(this.updatePoint, !0));
  }
  updateHandlers(i) {
    this.handlers = i;
  }
  end() {
    this.removeListeners?.(), this.removeScrollListeners?.(), this.scrollPositions.clear(), ei(this.updatePoint);
  }
}
const Eh = (n) => n === window ? { x: window.scrollX, y: window.scrollY } : {
  x: n.scrollLeft,
  y: n.scrollTop
};
function mu(n, i) {
  return i ? { point: i(n.point) } : n;
}
function U1(n, i) {
  return { x: n.x - i.x, y: n.y - i.y };
}
function Ah({ point: n }, i) {
  return {
    point: n,
    delta: U1(n, vT(i)),
    offset: U1(n, eO(i)),
    velocity: nO(i, 0.1)
  };
}
function eO(n) {
  return n[0];
}
function vT(n) {
  return n[n.length - 1];
}
function nO(n, i) {
  if (n.length < 2)
    return { x: 0, y: 0 };
  let r = n.length - 1, o = null;
  const u = vT(n);
  for (; r >= 0 && (o = n[r], !(u.timestamp - o.timestamp > /* @__PURE__ */ He(i))); )
    r--;
  if (!o)
    return { x: 0, y: 0 };
  o === n[0] && n.length > 2 && u.timestamp - o.timestamp > /* @__PURE__ */ He(i) * 2 && (o = n[1]);
  const f = /* @__PURE__ */ ln(u.timestamp - o.timestamp);
  if (f === 0)
    return { x: 0, y: 0 };
  const d = {
    x: (u.x - o.x) / f,
    y: (u.y - o.y) / f
  };
  return d.x === 1 / 0 && (d.x = 0), d.y === 1 / 0 && (d.y = 0), d;
}
const iO = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function aO(n) {
  return iO.has(n.tagName) || n.isContentEditable === !0;
}
const rO = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function sO(n) {
  return rO.has(n.tagName) || n.isContentEditable === !0;
}
const On = {
  x: !1,
  y: !1
};
function bT() {
  return On.x || On.y;
}
function oO(n) {
  return n === "x" || n === "y" ? On[n] ? null : (On[n] = !0, () => {
    On[n] = !1;
  }) : On.x || On.y ? null : (On.x = On.y = !0, () => {
    On.x = On.y = !1;
  });
}
function lO(n, { min: i, max: r }, o) {
  return i !== void 0 && n < i ? n = o ? Xt(i, n, o.min) : Math.max(n, i) : r !== void 0 && n > r && (n = o ? Xt(r, n, o.max) : Math.min(n, r)), n;
}
function k1(n, i, r) {
  return {
    min: i !== void 0 ? n.min + i : void 0,
    max: r !== void 0 ? n.max + r - (n.max - n.min) : void 0
  };
}
function uO(n, { top: i, left: r, bottom: o, right: u }) {
  return {
    x: k1(n.x, r, u),
    y: k1(n.y, i, o)
  };
}
function H1(n, i) {
  let r = i.min - n.min, o = i.max - n.max;
  return i.max - i.min < n.max - n.min && ([r, o] = [o, r]), { min: r, max: o };
}
function cO(n, i) {
  return {
    x: H1(n.x, i.x),
    y: H1(n.y, i.y)
  };
}
function fO(n, i) {
  let r = 0.5;
  const o = Ke(n), u = Ke(i);
  return u > o ? r = /* @__PURE__ */ ra(i.min, i.max - o, n.min) : o > u && (r = /* @__PURE__ */ ra(n.min, n.max - u, i.min)), ii(0, 1, r);
}
function dO(n, i) {
  const r = {};
  return i.min !== void 0 && (r.min = i.min - n.min), i.max !== void 0 && (r.max = i.max - n.min), r;
}
const lm = 0.35;
function hO(n = lm) {
  return n === !1 ? n = 0 : n === !0 && (n = lm), {
    x: P1(n, "left", "right"),
    y: P1(n, "top", "bottom")
  };
}
function P1(n, i, r) {
  return {
    min: G1(n, i),
    max: G1(n, r)
  };
}
function G1(n, i) {
  return typeof n == "number" ? n : n[i] || 0;
}
function q1(n) {
  let i = "";
  for (const r of n.path) {
    r.scroll = void 0, r.updateScroll();
    const { scroll: o } = r;
    r !== n.root && o && (i += o.offset.x + "," + o.offset.y + ",");
  }
  return i;
}
const mO = /* @__PURE__ */ new WeakMap();
class pO {
  constructor(i, r = () => i.getProps()) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ve(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = i, this.readProps = r;
  }
  start(i, { snapToCursor: r = !1, distanceThreshold: o } = {}) {
    if (this.visualElement.presenceContext?.isPresent === !1)
      return;
    const u = (v) => {
      r && this.snapToCursor(v), this.stopAnimation();
    }, f = (v, m) => {
      const { drag: b, dragConstraints: T, dragPropagation: w, onDragStart: A } = this.getProps();
      if (b && !w && (this.openDragLock?.(), this.openDragLock = oO(b), !this.openDragLock))
        return;
      this.latestPointerEvent = v, this.latestPanInfo = m, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints();
      const { projection: C } = this.visualElement;
      C && (C.isAnimationBlocked = !0, C.target = void 0), _n((O) => {
        let M = this.getAxisMotionValue(O).get() || 0;
        if (ac(M) && (M = tp(M, this.visualElement.current) || 0), mt.test(M))
          M = parseFloat(M);
        else if (ti.test(M)) {
          const z = C?.layout?.layoutBox[O];
          z && (M = Ke(z) * (parseFloat(M) / 100));
        }
        this.originPoint[O] = M;
      }), this.point = typeof T == "function" && T(this), A && Lt.update(() => A(v, m), !1, !0), im(this.visualElement, "transform"), this.visualElement.animationState?.setActive("whileDrag", !0);
    }, d = (v, m) => {
      this.latestPointerEvent = v, this.latestPanInfo = m;
      const { dragPropagation: b, dragDirectionLock: T, onDirectionLock: w, onDrag: A } = this.getProps();
      if (!b && !this.openDragLock)
        return;
      const { offset: C } = m;
      if (T && this.currentDirection === null) {
        if (this.currentDirection = yO(C), this.currentDirection === null)
          return;
        w && w(this.currentDirection);
      }
      this.updateAxis("x", C), this.updateAxis("y", C), this.point && this.point.move(), this.visualElement.render(), A && Lt.update(() => A(v, m), !1, !0);
    }, h = (v, m) => {
      this.latestPointerEvent = v, this.latestPanInfo = m, this.stop(v, m), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, y = () => {
      const { dragSnapToOrigin: v } = this.getProps();
      (v || this.constraints || this.point) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: g } = this.getProps();
    this.panSession = new yT(i, {
      onSessionStart: u,
      onStart: f,
      onMove: d,
      onSessionEnd: h,
      resumeAnimation: y
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: g,
      distanceThreshold: o,
      contextWindow: this.visualElement.current?.ownerDocument.defaultView,
      element: this.visualElement.current
    });
  }
  /**
   * @param dragAxes - The axes to animate on release, if not the `drag`
   * prop's, e.g. when drag was disabled mid-gesture.
   */
  stop(i, r, o) {
    const u = i || this.latestPointerEvent, f = r || this.latestPanInfo, d = this.isDragging;
    if (this.cancel(), !d || !f || !u)
      return;
    const { velocity: h } = f;
    this.startAnimation(h, o);
    const { onDragEnd: y } = this.getProps();
    y && Lt.postRender(() => y(u, f));
  }
  cancel() {
    this.isDragging = !1;
    const { projection: i, animationState: r } = this.visualElement;
    i && (i.isAnimationBlocked = !1), this.endPanSession(), !this.getProps().dragPropagation && this.openDragLock && (this.openDragLock(), this.openDragLock = null), r?.setActive("whileDrag", !1);
  }
  /**
   * Clean up the pan session without modifying other drag state.
   * This is used during unmount to ensure event listeners are removed
   * without affecting projection animations or drag locks.
   */
  endPanSession() {
    this.panSession?.end(), this.panSession = void 0;
  }
  updateAxis(i, r) {
    const { drag: o } = this.readProps();
    if (!r || !kr(i, o, this.currentDirection))
      return;
    const u = this.getAxisMotionValue(i);
    let f = this.originPoint[i] + r[i];
    const d = this.constraints && this.constraints[i];
    d && (f = lO(f, d, this.elastic[i])), this.point ? this.point[i] = f : u.set(f);
  }
  resolveConstraints() {
    const { dragConstraints: i, dragElastic: r } = this.getProps(), { projection: o } = this.visualElement, u = o && (o.layout || o.measure(!1)), f = this.constraints;
    po(i) ? (!this.constraints || this.scroll !== q1(o)) && (this.constraints = this.resolveRefConstraints()) : i && u && typeof i == "object" ? this.constraints = uO(u.layoutBox, i) : this.constraints = !1, this.elastic = hO(r), f !== this.constraints && !po(i) && u && this.constraints && !this.hasMutatedConstraints && _n((d) => {
      this.constraints !== !1 && this.getAxisMotionValue(d) && (this.constraints[d] = dO(u.layoutBox[d], this.constraints[d]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: i, onMeasureDragConstraints: r } = this.getProps();
    if (!po(i))
      return !1;
    const o = Y1(i), { projection: u } = this.visualElement;
    if (!u || !u.layout)
      return !1;
    this.scroll = q1(u);
    const f = GM(o, u.root, this.visualElement.getTransformPagePoint());
    let d = cO(u.layout.layoutBox, u.removeElementScroll(f));
    if (r) {
      const h = r(kM(d));
      this.hasMutatedConstraints = !!h, h && (d = Zx(h));
    }
    return d;
  }
  startAnimation(i, r) {
    const { drag: o, dragMomentum: u, dragElastic: f, dragTransition: d, dragSnapToOrigin: h, onDragTransitionEnd: y } = this.getProps(), g = {
      bounceStiffness: f ? 200 : 1e6,
      bounceDamping: f ? 40 : 1e7,
      timeConstant: 750,
      restDelta: 1,
      restSpeed: 10,
      ...d
    }, v = (T) => u && !(this.point && h) && kr(T, r || o, this.currentDirection) ? i[T] : 0;
    if (this.point && !h)
      return this.point.release({ x: v("x"), y: v("y") }, g).then(y);
    const m = this.constraints || {}, b = _n((T) => {
      if (!kr(T, r || o, this.currentDirection))
        return;
      let w = m[T] || {};
      (h === !0 || h === T) && (w = { min: 0, max: 0 });
      const A = {
        type: "inertia",
        velocity: v(T),
        ...g,
        ...w
      };
      return this.startAxisValueAnimation(T, A);
    });
    return Promise.all(b).then(y);
  }
  startAxisValueAnimation(i, r) {
    const o = this.getAxisMotionValue(i);
    return im(this.visualElement, i), o.start(uc(i, o, 0, r, this.visualElement, !1));
  }
  stopAnimation() {
    _n((i) => this.getAxisMotionValue(i).stop());
  }
  /**
   * Drag works differently depending on which props are provided.
   *
   * - If _dragX and _dragY are provided, we output the gesture delta directly to those motion values.
   * - Otherwise, we apply the delta to the x/y motion values.
   */
  getAxisMotionValue(i) {
    const r = `_drag${i.toUpperCase()}`, u = this.readProps()[r];
    return u || this.visualElement.getValue(i, this.visualElement.latestValues[i] ?? 0);
  }
  /**
   * Measure the live box - projection.layout may or may not include the
   * drag transform, depending on when it was measured.
   */
  snapToCursor({ clientX: i, clientY: r }) {
    const { drag: o } = this.getProps(), u = { x: i, y: r }, f = this.visualElement.getTransformPagePoint()?.(u) || u, d = this.visualElement.measureViewportBox();
    _n((h) => {
      if (!kr(h, o, this.currentDirection))
        return;
      const y = this.getAxisMotionValue(h), { min: g, max: v } = d[h];
      y.set((y.get() || 0) + f[h] - Xt(g, v, 0.5));
    });
  }
  /**
   * When the viewport resizes we want to check if the measured constraints
   * have changed and, if so, reposition the element within those new constraints
   * relative to where it was before the resize.
   */
  scalePositionWithinConstraints() {
    if (!this.visualElement.current)
      return;
    const { drag: i, dragConstraints: r } = this.getProps(), { projection: o } = this.visualElement;
    if (!po(r) || !o || !this.constraints)
      return;
    this.stopAnimation();
    const u = this.constraints, f = { x: 0, y: 0 };
    _n((h) => {
      const y = this.getAxisMotionValue(h).get();
      f[h] = fO({ min: y, max: y }, u[h]);
    });
    const { transformTemplate: d } = this.visualElement.getProps();
    this.visualElement.current.style.transform = d ? d({}, "") : "none", o.root?.updateScroll(), o.updateLayout(), this.constraints = !1, this.resolveConstraints(), _n((h) => {
      const y = this.getAxisMotionValue(h);
      if (!kr(h, i, null) || !y.get())
        return;
      const { min: g, max: v } = this.constraints[h];
      y.set(Xt(g, v, f[h]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    mO.set(this.visualElement, this);
    const i = this.visualElement.current, r = xo(i, "pointerdown", (g) => {
      const { drag: v, dragListener: m = !0 } = this.getProps(), b = g.target, T = b !== i && sO(b);
      v && m && !T && this.start(g);
    });
    let o;
    const u = () => {
      const { dragConstraints: g } = this.getProps(), v = po(g) && Y1(g);
      v && (this.constraints = this.resolveRefConstraints(), o || (o = gO(i, v, () => this.scalePositionWithinConstraints())));
    }, { projection: f } = this.visualElement, d = f.addEventListener("measure", u);
    f.layout || (f.root?.updateScroll(), f.updateLayout()), Lt.read(u);
    const h = qa(window, "resize", () => this.scalePositionWithinConstraints()), y = f.addEventListener("didUpdate", (({ delta: g, hasLayoutChanged: v }) => {
      this.isDragging && v && (_n((m) => {
        if (!kr(m, this.getProps().drag, this.currentDirection))
          return;
        const b = this.getAxisMotionValue(m);
        this.originPoint[m] += g[m].translate, b.set(b.get() + g[m].translate);
      }), this.visualElement.render());
    }));
    return () => {
      h(), r(), d(), y(), o?.();
    };
  }
  getProps() {
    const i = this.readProps(), { dragElastic: r = lm, dragMomentum: o = !0 } = i;
    return { ...i, dragElastic: r, dragMomentum: o };
  }
}
function po(n) {
  return !!n && typeof n == "object" && ("current" in n || "nodeType" in n);
}
const Y1 = (n) => "current" in n ? n.current : n;
function I1(n) {
  let i = !0;
  return () => {
    if (i) {
      i = !1;
      return;
    }
    n();
  };
}
function gO(n, i, r) {
  const o = V1(n, I1(r)), u = V1(i, I1(r));
  return () => {
    o(), u();
  };
}
function kr(n, i, r) {
  return (i === !0 || i === n) && (r === null || r === n);
}
function yO(n, i = 10) {
  let r = null;
  return Math.abs(n.y) > i ? r = "y" : Math.abs(n.x) > i && (r = "x"), r;
}
function ST(n, i) {
  const r = fc(n), o = new AbortController(), u = {
    passive: !0,
    ...i,
    signal: o.signal
  }, f = ip(() => o.abort());
  return [r, u, f];
}
function vO(n) {
  return !(n.pointerType === "touch" || bT());
}
function bO(n, i, r = {}) {
  i = ap(i);
  const [o, u, f] = ST(n, r);
  return o.forEach((d) => {
    let h = !1, y = !1, g;
    const v = () => {
      d.removeEventListener("pointerleave", w);
    }, m = (C) => {
      g && (g(C), g = void 0), v();
    }, b = (C) => {
      h = !1, window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", b), y && (y = !1, m(C));
    }, T = () => {
      h = !0, window.addEventListener("pointerup", b, u), window.addEventListener("pointercancel", b, u);
    }, w = (C) => {
      if (C.pointerType !== "touch") {
        if (h) {
          y = !0;
          return;
        }
        m(C);
      }
    }, A = (C) => {
      if (!vO(C))
        return;
      y = !1;
      const O = i(d, C);
      typeof O == "function" && (g = O, d.addEventListener("pointerleave", w, u));
    };
    d.addEventListener("pointerenter", A, u), d.addEventListener("pointerdown", T, u);
  }), f;
}
const xT = (n, i) => i ? n === i ? !0 : xT(n, i.parentElement) : !1, Vu = /* @__PURE__ */ new WeakSet();
function X1(n) {
  return (i) => {
    i.key === "Enter" && n(i);
  };
}
function Ch(n, i) {
  n.dispatchEvent(new PointerEvent("pointer" + i, { isPrimary: !0, bubbles: !0 }));
}
const SO = (n, i) => {
  let r = !1;
  const o = X1(() => {
    Vu.has(n) || (r = !0, Ch(n, "down"));
  }), u = X1(() => {
    r && (r = !1, Ch(n, "up"));
  });
  n.addEventListener("keydown", o, i), n.addEventListener("keyup", u, i), n.addEventListener("blur", () => {
    n.removeEventListener("keydown", o), n.removeEventListener("keyup", u), r && Ch(n, "cancel");
  }, { ...i, once: !0 });
};
function K1(n) {
  return hp(n) && !bT();
}
const F1 = /* @__PURE__ */ new WeakSet();
function xO(n, i, r = {}) {
  i = ap(i);
  const [o, u, f] = ST(n, r), d = (h) => {
    const y = h.currentTarget;
    if (!K1(h) || F1.has(h))
      return;
    Vu.add(y), r.stopPropagation && F1.add(h);
    const g = i(y, h), v = { ...u, capture: !0 }, m = (w, A) => {
      window.removeEventListener("pointerup", b, v), window.removeEventListener("pointercancel", T, v), Vu.has(y) && Vu.delete(y), K1(w) && typeof g == "function" && g(w, { success: A });
    }, b = (w) => {
      m(w, y === window || y === document || r.useGlobalTarget || xT(y, w.target));
    }, T = (w) => {
      m(w, !1);
    };
    window.addEventListener("pointerup", b, v), window.addEventListener("pointercancel", T, v);
  };
  return o.forEach((h) => {
    (r.useGlobalTarget ? window : h).addEventListener("pointerdown", d, u), es(h) && (h.addEventListener("focus", () => SO(h, u), u), !aO(h) && !h.hasAttribute("tabindex") && (h.tabIndex = 0));
  }), f;
}
function Z1(n, i) {
  const r = window.getComputedStyle(n);
  return ds(i) ? r.getPropertyValue(i) : r[i];
}
const bo = /* @__PURE__ */ new Set(), Q1 = ({ timestamp: n }) => {
  bo.forEach((i) => i.tick(n));
};
class TO extends oc {
  constructor(i) {
    super(), this.state = "idle", this.startTime = 0, this.currentTime = 0, this.started = !1, this.hasNextTarget = !1, this.nextTarget = 0, this.stop = () => {
      this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = i, this.factory = i.type, this.generator = this.factory(i);
    const { driver: r } = i;
    r && (this.driver = r((o) => this.tick(o))), this.startTime = this.now(), this.state = "running", this.driver ? this.driver.start() : (bo.size || Lt.update(Q1, !0), bo.add(this));
  }
  /**
   * Aim at a new target from wherever the animation has reached by the
   * next tick. `velocity` fixes the velocity to steer with, otherwise
   * the generator's is used.
   */
  setTarget(i, r) {
    this.nextTarget = i, this.nextVelocity = r, this.hasNextTarget = !0;
  }
  /**
   * Steer towards new keyframes from the current position and velocity.
   * Springs are updated in place; other generators are recreated.
   */
  retarget(i, r) {
    const { options: o, generator: u } = this;
    o.keyframes = i, o.velocity = r, this.startTime = this.now(), this.currentTime = 0, u.retarget ? u.retarget(i, r) : this.generator = this.factory(o);
  }
  tick(i) {
    const { options: r, hasNextTarget: o } = this, { delay: u = 0, onUpdate: f, onPlay: d } = r;
    this.started || (this.startTime = Xm(this.startTime, i));
    const h = Math.round(i - this.startTime) - u, y = this.currentTime = Math.max(0, h), g = this.generator.next(y), v = h < 0 ? r.keyframes[0] : g.value;
    if (o) {
      this.hasNextTarget = !1;
      const { keyframes: m } = r;
      m[0] = v, m[1] = this.nextTarget, this.retarget(m, this.nextVelocity ?? this.getGeneratorVelocity());
    }
    (o || !this.started) && (this.started = !0, d?.()), this.state === "running" && (f?.(v), g.done && h >= 0 && !o && !this.hasNextTarget && this.state === "running" && (this.notifyFinished(), this.teardown(), this.state = "finished", r.onComplete?.()));
  }
  getGeneratorVelocity() {
    return vx(this.generator, this.currentTime, this.options.velocity);
  }
  now() {
    return this.driver ? this.driver.now() : $t.now();
  }
  teardown() {
    this.state = "idle", this.driver ? this.driver.stop() : (bo.delete(this), bo.size || ei(Q1));
  }
}
function EO(n, i, r) {
  const o = n.get();
  let u = null, f;
  const d = typeof o == "string" ? o.replace(/[\d.-]/g, "") : void 0, h = (v) => f(d ? v + d : v), y = () => n.events.animationStart?.notify(), g = () => {
    u && (u.stop(), u = null), n.animation = void 0;
  };
  if (n.attach((v, m) => {
    f = m;
    const b = Jr(v);
    if (u?.state === "running") {
      u.setTarget(b, r.velocity);
      return;
    }
    const T = Jr(n.get()), w = u ? u.getGeneratorVelocity() : n.getVelocity();
    if (g(), T === b)
      return;
    const A = {
      keyframes: [T, b],
      velocity: w,
      restDelta: 1e-3,
      restSpeed: 0.01,
      ...r,
      onUpdate: h
    }, C = u = new TO({
      ...A,
      onPlay: y
    });
    n.animation = C, C.then(() => {
      u === C && (u = null, n.animation = void 0, n.events.animationComplete?.notify());
    });
  }, g), le(i)) {
    let v = r.skipInitialAnimation === !0;
    const m = (A) => {
      v ? (v = !1, n.jump(J1(A, d), !1)) : n.set(J1(A, d));
    }, b = i.on("change", m), T = i.get();
    Jr(T) - Jr(n.get()) && m(T);
    const w = n.on("destroy", b);
    return () => {
      b(), w(), g();
    };
  }
  return g;
}
function J1(n, i) {
  return i ? n + i : n;
}
function AO(n, i, r) {
  return EO(n, i, { ...r, type: rc });
}
class la {
  constructor(i) {
    this.isMounted = !1, this.node = i;
  }
  update() {
  }
}
const TT = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]), ET = (n) => typeof n == "string" && n.toLowerCase() === "svg";
function CO(n, i, r, o) {
  mT(n, i, void 0, o);
  for (const u in i.attrs)
    n.setAttribute(TT.has(u) ? u : Mo(u), i.attrs[u]);
}
function AT(n, i, r) {
  const o = dp(n, i, r);
  for (const u in n)
    if (u !== "children" && (le(n[u]) || le(i[u]))) {
      const f = Vn.indexOf(u) !== -1 ? "attr" + u.charAt(0).toUpperCase() + u.substring(1) : u;
      o[f] = n[u];
    }
  return o;
}
class wO extends hT {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ve;
  }
  getBaseTargetFromProps(i, r) {
    return un.has(r) ? super.getBaseTargetFromProps(i, r) ?? Do(r) : i[r];
  }
  /**
   * An independent transform's origin is never read from the DOM, so it
   * starts from its latest or default value and renders on mount.
   */
  getDefaultValue(i) {
    return un.has(i) ? this.latestValues[i] ?? Do(i) : void 0;
  }
  readValueFromInstance(i, r) {
    if (un.has(r)) {
      const o = Ex(r);
      return o && o.default || 0;
    }
    if (lp.includes(r)) {
      const u = getComputedStyle(i)[r];
      if (typeof u == "string" && u)
        return u.trim();
    }
    return r = TT.has(r) ? r : Mo(r), i.getAttribute(r);
  }
  scrapeMotionValuesFromProps(i, r, o) {
    return AT(i, r, o);
  }
  build(i, r, o) {
    Kx(i, r, this.isSVGTag, o.transformTemplate, o.style);
  }
  renderInstance(i, r, o, u) {
    CO(i, r, o, u);
  }
  mount(i) {
    this.isSVGTag = ET(i.tagName), super.mount(i);
  }
}
function CT(n, i) {
  if (!Array.isArray(i))
    return !1;
  const r = i.length;
  if (r !== n.length)
    return !1;
  for (let o = 0; o < r; o++)
    if (i[o] !== n[o])
      return !1;
  return !0;
}
const DO = [...hc].reverse(), $1 = (n) => n?.out === !0 ? n : n?.out;
function RO(n) {
  let i = (h) => Promise.all(h.map(({ animation: y, options: g }) => pM(n, y, g))), r = W1(), o = !0, u = !1;
  function f(h) {
    const { props: y, parent: g, manuallyAnimateOnMount: v } = n, { initial: m } = y, b = o || u, T = [], w = (I = m) => typeof I != "boolean" && ka(n, Array.isArray(I) ? I[0] : I, n.presenceContext?.custom) || void 0, A = /* @__PURE__ */ new Map();
    let C = {}, O = 1 / 0, M = n;
    do
      M = M.props.inherit !== !1 && M.parent;
    while (M && !M.isControllingVariants);
    const z = b && $1(w(m ?? (M && M.props.initial))?.transition);
    if (DO.forEach((I, K) => {
      const N = r[I], j = y[I], Q = M && M.props[I], nt = j !== void 0 ? j : _o(Q) || Q === !1 ? Q : void 0, ot = _o(nt), it = I === h ? N.isActive : null, vt = ot && j === void 0 && !(b && v);
      if (N.protectedKeys = { ...C }, !N.isActive && it === null || !nt && !N.prevProp || dc(nt) || typeof nt == "boolean")
        return;
      if (it === !1 && (O = K), I === "exit" && N.isActive && it !== !0) {
        C = {
          ...C,
          ...N.prevResolvedValues
        };
        return;
      }
      const At = MO(N.prevProp, nt);
      let at = At || ot && (it && !vt || K > O), U = !1;
      const G = Array.isArray(nt) ? nt : [nt];
      let F = {}, Z;
      if (it !== !1)
        for (const tt of G) {
          const { transition: ut, transitionEnd: yt, ...D } = ka(n, tt, Bx(n, I)) || {};
          F = {
            ...F,
            ...D,
            ...yt
          }, Z = $1(ut) || Z;
        }
      const { prevResolvedValues: k } = N;
      for (const tt in { ...k, ...F }) {
        if (tt in C)
          continue;
        const ut = F[tt], yt = k[tt], D = Array.isArray(ut) && Array.isArray(yt) ? !CT(ut, yt) || At : ut !== yt;
        let q;
        if (D && ut == null)
          A.has(tt) || A.set(tt, N.prevOut);
        else if (D || ut !== void 0 && A.has(tt)) {
          at = !0, q = A.get(tt) || z, A.delete(tt) && (U = !0), N.needsAnimating[tt] = !0;
          const W = n.getValue(tt);
          W && (W.liveStyle = !1);
        } else
          N.protectedKeys[tt] = !0;
        N.out[tt] = q;
      }
      if (N.prevProp = nt, N.prevResolvedValues = F, N.prevOut = Z, N.isActive && (C = { ...C, ...F }), at && (!(vt && At) || U))
        for (const tt of G) {
          const ut = { type: I };
          if (typeof tt == "string" && b && v && g?.enteringChildren) {
            const yt = ka(g, tt)?.transition?.delayChildren;
            ut.delay = Vx(g.enteringChildren, n, yt);
          }
          T.push({ animation: tt, options: ut });
        }
    }), A.size) {
      const I = {}, K = w();
      let N = K?.transition;
      A.forEach((j, Q) => {
        j && (N = {
          ...N || n.getDefaultTransition(),
          [Q]: j
        });
        const nt = n.getValue(Q);
        nt && (nt.liveStyle = !0);
        const ot = K && !Array.isArray(m) ? K[Q] : void 0, it = n.getBaseTargetFromProps(y, Q);
        I[Q] = (ot !== void 0 ? ot : it !== void 0 && !le(it) ? it : n.initialValues[Q] === void 0 ? n.baseTarget[Q] : void 0) ?? null;
      }), N && (I.transition = N), T.push({ animation: I });
    }
    const H = b && n.blockInitialAnimation || o && !v && (y.initial === !1 || y.initial === y.animate);
    return o = u = !1, !H && T.length ? i(T) : Promise.resolve();
  }
  function d(h, y) {
    if (r[h].isActive === y)
      return Promise.resolve();
    n.variantChildren?.forEach((v) => v.animationState?.setActive(h, y)), r[h].isActive = y;
    const g = f(h);
    for (const v in r)
      r[v].protectedKeys = {};
    return g;
  }
  return {
    animateChanges: f,
    setActive: d,
    /**
     * Allows tests to inject a mocked animate function.
     * @internal
     */
    setAnimateFunction: (h) => {
      i = h(n);
    },
    getState: () => r,
    reset: () => {
      r = W1(), u = !0;
    }
  };
}
function MO(n, i) {
  return typeof i == "string" ? i !== n : Array.isArray(i) ? !CT(i, n) : !1;
}
function W1() {
  const n = {};
  for (const i of hc)
    n[i] = {
      isActive: i === "animate",
      protectedKeys: {},
      needsAnimating: {},
      prevResolvedValues: {},
      out: {}
    };
  return n;
}
const Ya = /* @__PURE__ */ x.createContext({
  transformPagePoint: (n) => n,
  isStatic: !1,
  reducedMotion: "never"
});
function tS(n, i) {
  if (typeof n == "function")
    return n(i);
  n != null && (n.current = i);
}
function OO(...n) {
  return (i) => {
    let r = !1;
    const o = n.map((u) => {
      const f = tS(u, i);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let u = 0; u < o.length; u++) {
          const f = o[u];
          typeof f == "function" ? f() : tS(n[u], null);
        }
      };
  };
}
function _O(...n) {
  return x.useCallback(OO(...n), n);
}
const eS = (n) => {
  const { width: i, height: r } = n?.getBoundingClientRect() || {};
  return [
    i / n?.offsetWidth || 1,
    r / n?.offsetHeight || 1
  ];
}, wT = (n) => {
  let { left: i, top: r } = n.getBoundingClientRect(), o = n;
  for (; o = o.parentElement || o.parentNode?.host; ) {
    const { scrollLeft: d, scrollTop: h } = o;
    if (d || h) {
      const [y, g] = eS(o);
      i += d * y, r += h * g;
    }
    if (getComputedStyle(o).position === "fixed")
      break;
  }
  const [u, f] = eS(n.offsetParent);
  return [i / u, r / f];
};
class NO extends x.Component {
  getSnapshotBeforeUpdate(i) {
    const r = this.props.getElement();
    if (es(r) && i.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const o = r.offsetParent, u = es(o) && o.offsetWidth || 0, f = es(o) && o.offsetHeight || 0, d = getComputedStyle(r), h = this.props.sizeRef.current;
      h.height = parseFloat(d.height), h.width = parseFloat(d.width), h.top = r.offsetTop, h.left = r.offsetLeft, h.right = u - h.width - h.left, h.bottom = f - h.height - h.top, h.direction = d.direction, h.point = wT(r);
    }
    return null;
  }
  /**
   * Required with getSnapshotBeforeUpdate to stop React complaining.
   */
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
}
function zO({ children: n, isPresent: i, anchorX: r, anchorY: o, root: u, pop: f, popNode: d }) {
  const h = x.useId(), y = x.useRef(null), g = x.useRef({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: v } = x.useContext(Ya), m = f !== !1 ? n.props?.ref ?? n?.ref : void 0, b = _O(y, m), T = () => y.current || d?.current?.current, w = (A) => {
    const { width: C, height: O, top: M, left: z, right: H, bottom: I, direction: K } = g.current, N = K === "rtl", j = r === "left" ? N ? `right:${H}` : `left:${z}` : N ? `left:${z}` : `right:${H}`, Q = o === "bottom" ? `bottom:${I}` : `top:${M}`;
    A?.insertRule(`[data-motion-pop-id="${h}"]{position:absolute!important;width:${C}px!important;height:${O}px!important;${j}px!important;${Q}px!important}`);
  };
  return x.useInsertionEffect(() => {
    const { width: A, height: C } = g.current, O = T();
    if (i || f === !1 || !O || !A || !C)
      return;
    O.dataset.motionPopId = h;
    const M = O.ownerDocument, z = M.createElement("style");
    v && (z.nonce = v);
    const H = u ?? M.head;
    H.appendChild(z), w(z.sheet);
    let I = 0, K = 0;
    return Oo.setup(() => {
      const [N, j] = wT(O);
      I = g.current.point[0] - N, K = g.current.point[1] - j;
    }), Oo.read(() => {
      const { sheet: N } = z;
      if (!N || !I && !K)
        return;
      const j = g.current;
      j.left += I, j.right -= I, j.top += K, j.bottom -= K, N.deleteRule(0), w(N);
    }), () => {
      O.removeAttribute("data-motion-pop-id"), H.contains(z) && H.removeChild(z);
    };
  }, [i]), E.jsx(NO, { isPresent: i, getElement: T, sizeRef: g, pop: f, children: f === !1 ? n : x.cloneElement(n, { ref: b }) });
}
const jO = ({ children: n, initial: i, isPresent: r, onExitComplete: o, custom: u, presenceAffectsLayout: f, mode: d, anchorX: h, anchorY: y, root: g }) => {
  const v = cs(VO), m = x.useId(), b = x.useRef(), T = x.useRef(r), w = x.useRef(o);
  ss(() => {
    T.current = r, w.current = o;
  });
  let A = !0, C = x.useMemo(() => (A = !1, {
    id: m,
    initial: i,
    isPresent: r,
    custom: u,
    onExitComplete: (O) => {
      v.set(O, !0);
      for (const M of v.values())
        if (!M)
          return;
      o && o();
    },
    register: (O, M) => (v.set(O, !1), M && M.parent?.presenceContext?.id !== m && (b.current = M), () => {
      v.delete(O), !T.current && !v.size && w.current?.();
    })
  }), [r, v, o]);
  return f && A && (C = { ...C }), x.useMemo(() => {
    v.forEach((O, M) => v.set(M, !1));
  }, [r]), x.useEffect(() => {
    !r && !v.size && o && o();
  }, [r]), n = E.jsx(zO, { pop: d === "popLayout", isPresent: r, anchorX: h, anchorY: y, root: g, popNode: b, children: n }), E.jsx(ic.Provider, { value: C, children: n });
};
function VO() {
  return /* @__PURE__ */ new Map();
}
function DT(n = !0) {
  const i = x.useContext(ic);
  if (i === null)
    return [!0, null];
  const { isPresent: r, onExitComplete: o, register: u } = i, f = x.useId();
  x.useEffect(() => {
    if (n)
      return u(f);
  }, [n]);
  const d = x.useCallback(() => n && o && o(f), [f, o, n]);
  return !r && o ? [!1, d] : [!0];
}
const go = (n) => n.key || "";
function nS(n) {
  const i = [];
  return x.Children.forEach(n, (r) => {
    x.isValidElement(r) && i.push(r);
  }), i;
}
const LO = ({ children: n, custom: i, initial: r = !0, onExitComplete: o, presenceAffectsLayout: u = !0, mode: f = "sync", propagate: d = !1, anchorX: h = "left", anchorY: y = "top", root: g }) => {
  const [v, m] = DT(d), b = x.useMemo(() => nS(n), [n]), T = d && !v ? [] : b.map(go), w = x.useRef(!0), A = cs(() => /* @__PURE__ */ new Map()), C = x.useRef(/* @__PURE__ */ new Set()), [O, M] = x.useState(b), [z, H] = x.useState(b);
  ss(() => {
    d && !v && !z.length && m?.();
  }, [v, d, z.length, m]);
  const I = x.useRef();
  x.useEffect(() => () => {
    const j = I.current;
    I.current = void 0, j?.();
  }, [z]), ss(() => {
    w.current = !1;
    for (let j = 0; j < z.length; j++) {
      const Q = go(z[j]);
      T.includes(Q) ? (A.delete(Q), C.current.delete(Q)) : A.get(Q) !== !0 && A.set(Q, !1);
    }
  }, [z, T.length, T.join("-")]);
  const K = [];
  if (b !== O) {
    let j = [...b], Q = 0;
    for (const nt of z) {
      const ot = T.indexOf(go(nt));
      ot === -1 ? (j.splice(Q++, 0, nt), K.push(nt)) : Q = ot + K.length + 1;
    }
    return K.every((nt) => A.get(go(nt))) ? j = b : f === "wait" && (j = K), H(nS(j)), M(b), null;
  }
  const { forceRender: N } = x.useContext(Mm);
  return E.jsx(E.Fragment, { children: z.map((j) => {
    const Q = go(j), nt = d && !v ? !1 : b === z || T.includes(Q), ot = () => {
      if (C.current.has(Q))
        return;
      if (A.has(Q))
        C.current.add(Q), A.set(Q, !0);
      else
        return;
      let it = !0;
      A.forEach((vt) => {
        vt || (it = !1);
      }), it && (N?.(), M([]), d && m?.(), I.current = o);
    };
    return E.jsx(jO, { isPresent: nt, initial: !w.current || r ? void 0 : !1, custom: i, presenceAffectsLayout: u, mode: f, root: g, onExitComplete: nt ? void 0 : ot, anchorX: h, anchorY: y, children: j }, Q);
  }) });
}, RT = /* @__PURE__ */ x.createContext({
  strict: !1
}), iS = {
  animation: ["variants", ...hc],
  exit: ["exit"],
  drag: ["drag", "dragControls"],
  focus: ["whileFocus"],
  hover: ["whileHover", "onHoverStart", "onHoverEnd"],
  tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"],
  pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"],
  inView: ["whileInView", "onViewportEnter", "onViewportLeave"],
  layout: ["layout", "layoutId"]
};
let aS = !1;
function BO() {
  if (aS)
    return;
  const n = {};
  for (const i in iS)
    n[i] = {
      isEnabled: (r) => iS[i].some((o) => !!r[o])
    };
  dT(n), aS = !0;
}
function MT() {
  return BO(), P3();
}
function UO(n) {
  const i = MT();
  for (const r in n)
    i[r] = {
      ...i[r],
      ...n[r]
    };
  dT(i);
}
function kO({ children: n, ...i }) {
  const r = x.useContext(Ya);
  i = { ...r, ...i }, i.transition = Wm(i.transition, r.transition), i.isStatic = cs(() => i.isStatic);
  const o = x.useMemo(() => i, [
    JSON.stringify(i.transition),
    i.transformPagePoint,
    i.reducedMotion,
    i.skipAnimations,
    i.isValidProp
  ]);
  return E.jsx(Ya.Provider, { value: o, children: n });
}
const pc = /* @__PURE__ */ x.createContext({});
function HO(n, i) {
  if (mc(n)) {
    const { initial: r, animate: o } = n;
    return {
      initial: r === !1 || _o(r) ? r : void 0,
      animate: _o(o) ? o : void 0
    };
  }
  return n.inherit !== !1 ? i : {};
}
function PO(n) {
  const { initial: i, animate: r } = HO(n, x.useContext(pc));
  return x.useMemo(() => ({ initial: i, animate: r }), [rS(i), rS(r)]);
}
function rS(n) {
  return Array.isArray(n) ? n.join(" ") : n;
}
const pp = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function OT(n, i, r) {
  for (const o in i)
    !le(i[o]) && !pT(o, r) && (n[o] = i[o]);
}
function GO({ transformTemplate: n }, i) {
  return x.useMemo(() => {
    const r = pp();
    return op(r, i, n), Object.assign({}, r.vars, r.style);
  }, [i]);
}
function qO(n, i) {
  const r = n.style || {}, o = {};
  return OT(o, r, n), Object.assign(o, GO(n, i)), o;
}
function YO(n, i) {
  const r = {}, o = qO(n, i);
  return n.drag && n.dragListener !== !1 && (r.draggable = !1, o.userSelect = o.WebkitUserSelect = o.WebkitTouchCallout = "none", o.touchAction = n.drag === !0 ? "none" : `pan-${n.drag === "x" ? "y" : "x"}`), n.tabIndex === void 0 && (n.onTap || n.onTapStart || n.whileTap) && (r.tabIndex = 0), r.style = o, r;
}
const _T = () => ({
  ...pp(),
  attrs: {}
});
function IO(n, i, r, o) {
  const u = x.useMemo(() => {
    const f = _T();
    return Kx(f, i, ET(o), n.transformTemplate, n.style), {
      ...f.attrs,
      style: { ...f.style }
    };
  }, [i]);
  if (n.style) {
    const f = {};
    return OT(f, n.style, n), { ...u, style: { ...f, ...u.style } };
  }
  return u;
}
const XO = /* @__PURE__ */ new Set([
  "animate",
  "exit",
  "variants",
  "initial",
  "style",
  "values",
  "transition",
  "transformTemplate",
  "custom",
  "inherit",
  "onBeforeLayoutMeasure",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "onDragStart",
  "onDrag",
  "onDragEnd",
  "onMeasureDragConstraints",
  "onDirectionLock",
  "onDragTransitionEnd",
  "_dragX",
  "_dragY",
  "onHoverStart",
  "onHoverEnd",
  "onViewportEnter",
  "onViewportLeave",
  "globalTapTarget",
  "propagate",
  "ignoreStrict",
  "viewport"
]);
function Ju(n) {
  return n.startsWith("while") || n.startsWith("drag") && n !== "draggable" || n.startsWith("layout") || n.startsWith("onTap") || n.startsWith("onPan") || n.startsWith("onLayout") || XO.has(n);
}
function KO(n, i) {
  return n.startsWith("on") ? !Ju(n) : i?.(n) ?? !Ju(n);
}
function FO(n, i, r, o) {
  const u = {};
  for (const f in n)
    f === "values" && typeof n.values == "object" || le(n[f]) || (KO(f, o) || r === !0 && Ju(f) || !i && !Ju(f) || // If trying to use native HTML drag events, forward drag listeners
    n.draggable && f.startsWith("onDrag")) && (u[f] = n[f]);
  return u;
}
const ZO = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "switch",
  "symbol",
  "svg",
  "text",
  "tspan",
  "use",
  "view"
];
function gp(n) {
  return (
    /**
     * If it's not a string, it's a custom React component. Currently we only support
     * HTML custom React components.
     */
    typeof n != "string" || /**
     * If it contains a dash, the element is a custom HTML webcomponent.
     */
    n.includes("-") ? !1 : (
      /**
       * If it's in our list of lowercase SVG tags, it's an SVG component
       */
      !!(ZO.indexOf(n) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(n))
    )
  );
}
function QO(n, i, r, { latestValues: o }, u, f = !1, d, h) {
  const g = (d ?? gp(n) ? IO : YO)(i, o, u, n), v = FO(i, typeof n == "string", f, h), m = n !== x.Fragment ? { ...v, ...g, ref: r } : {}, { children: b } = i, T = x.useMemo(() => le(b) ? b.get() : b, [b]);
  return x.createElement(n, {
    ...m,
    children: T
  });
}
function JO({ scrapeMotionValuesFromProps: n, createRenderState: i }, r, o, u) {
  return {
    latestValues: $O(r, o, u, n),
    renderState: i()
  };
}
function $O(n, i, r, o) {
  const u = {}, f = o(n, {});
  for (const b in f)
    u[b] = Mu(f[b]);
  let { initial: d, animate: h } = n;
  const y = mc(n), g = cT(n);
  i && g && !y && n.inherit !== !1 && (d === void 0 && (d = i.initial), h === void 0 && (h = i.animate));
  let v = r ? r.initial === !1 : !1;
  v = v || d === !1;
  const m = v ? h : d;
  if (m && typeof m != "boolean" && !dc(m)) {
    const b = Array.isArray(m) ? m : [m];
    for (let T = 0; T < b.length; T++) {
      const w = Lx(n, b[T]);
      if (w) {
        const { transitionEnd: A, transition: C, ...O } = w;
        for (const M in O) {
          let z = O[M];
          if (Array.isArray(z)) {
            const H = v ? z.length - 1 : 0;
            z = z[H];
          }
          z !== null && (u[M] = z);
        }
        for (const M in A)
          u[M] = A[M];
      }
    }
  }
  return u;
}
const NT = (n) => (i, r) => {
  const o = x.useContext(pc), u = x.useContext(ic), f = () => JO(n, i, o, u);
  return r ? f() : cs(f);
}, WO = /* @__PURE__ */ NT({
  scrapeMotionValuesFromProps: dp,
  createRenderState: pp
}), t_ = /* @__PURE__ */ NT({
  scrapeMotionValuesFromProps: AT,
  createRenderState: _T
}), e_ = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function n_(n, i, r) {
  const o = x.useRef(r);
  x.useInsertionEffect(() => {
    o.current = r;
  });
  const u = x.useRef(null);
  return x.useCallback((f) => {
    f && n.onMount?.(f), i && (f ? i.mount(f) : i.unmount());
    const d = o.current;
    if (typeof d == "function")
      if (f) {
        const h = d(f);
        typeof h == "function" && (u.current = h);
      } else u.current ? (u.current(), u.current = null) : d(f);
    else d && (d.current = f);
  }, [i]);
}
const zT = /* @__PURE__ */ x.createContext({});
function i_(n, i, r, o, u, f) {
  const { visualElement: d } = x.useContext(pc), h = x.useContext(RT), y = x.useContext(ic), g = x.useContext(Ya), v = g.reducedMotion, m = g.skipAnimations, b = x.useRef(null), T = x.useRef(!1);
  o = o || h.renderer, !b.current && o && (b.current = o(n, {
    visualState: i,
    parent: d,
    props: r,
    presenceContext: y,
    blockInitialAnimation: y ? y.initial === !1 : !1,
    reducedMotionConfig: v,
    skipAnimations: m,
    isSVG: f
  }), T.current && b.current && (b.current.manuallyAnimateOnMount = !0));
  const w = b.current, A = x.useContext(zT);
  w && !w.projection && u && (w.type === "html" || w.type === "svg") && u.create(w, r, A), x.useInsertionEffect(() => {
    w && w.props !== r && w.update(r, y);
  });
  const C = r[Ux], O = x.useRef(!!C && typeof window < "u" && !window.MotionHandoffIsComplete?.(C) && window.MotionHasOptimisedAnimation?.(C));
  return ss(() => {
    !T.current || !w || (w.animationState?.animateChanges(), w.enteringChildren = void 0);
  }, []), ss(() => {
    T.current = !0, w && (window.MotionIsMounted = !0, w.updateFeatures(), w.scheduleRenderMicrotask(), O.current && w.animationState && w.animationState.animateChanges());
  }), x.useEffect(() => {
    w && (!O.current && w.animationState && w.animationState.animateChanges(), O.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(C);
    }), O.current = !1), w.enteringChildren = void 0);
  }), w;
}
function wh(n, { forwardMotionProps: i = !1, type: r } = {}, o, u) {
  o && UO(o);
  const f = r ? r === "svg" : gp(n), d = f ? t_ : WO;
  function h(g, v) {
    let m;
    const b = a_(g);
    cs(() => !!_u.current?.sharedNodes.get(b)?.lead && g.initial) && (g = { ...g, initial: !1 });
    const T = {
      ...x.useContext(Ya),
      ...g,
      layoutId: b
    }, { isStatic: w, isValidProp: A } = T, C = PO(g), O = d(g, w);
    if (!w && typeof window < "u") {
      r_();
      const M = s_(T);
      C.visualElement = i_(n, O, T, u, M.ProjectionNode, f), (M.isEnabled || C.visualElement?.projection?.options.layoutId) && (m = M.MeasureLayout);
    }
    return E.jsxs(pc.Provider, { value: C, children: [m && C.visualElement ? E.jsx(m, { visualElement: C.visualElement, ...T }) : null, QO(n, g, n_(O, C.visualElement, v), O, w, i, f, A)] });
  }
  h.displayName = `motion.${typeof n == "string" ? n : `create(${n.displayName ?? n.name ?? ""})`}`;
  const y = x.forwardRef(h);
  return y[e_] = n, y;
}
function a_({ layoutId: n }) {
  const i = x.useContext(Mm).id;
  return i && n !== void 0 ? i + "-" + n : n;
}
function r_(n, i) {
  x.useContext(RT).strict;
}
function s_(n) {
  const i = MT(), { drag: r, layout: o } = i;
  if (!r && !o)
    return {};
  const u = { ...r, ...o };
  return {
    MeasureLayout: u.MeasureLayout,
    isEnabled: r?.isEnabled(n) || o?.isEnabled(n),
    ProjectionNode: u.ProjectionNode
  };
}
function o_(n, i) {
  if (typeof Proxy > "u")
    return wh;
  const r = /* @__PURE__ */ new Map(), o = (f, d) => wh(f, d, n, i), u = (f, d) => o(f, d);
  return new Proxy(u, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (f, d) => d === "create" ? o : (r.has(d) || r.set(d, wh(d, void 0, n, i)), r.get(d))
  });
}
const l_ = (n, i) => i.isSVG ?? gp(n) ? new wO(i) : new Y3(i, {
  allowProjection: n !== x.Fragment
});
class u_ extends la {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(i) {
    super(i), i.animationState || (i.animationState = RO(i));
  }
  updateAnimationControlsSubscription() {
    const { animate: i } = this.node.getProps();
    dc(i) && (this.unmountControls = i.subscribe(this.node));
  }
  /**
   * Subscribe any provided AnimationControls to the component's VisualElement
   */
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    this.node.getProps().animate !== this.node.prevProps?.animate && this.updateAnimationControlsSubscription();
  }
  unmount() {
    this.node.animationState.reset(), this.unmountControls?.();
  }
}
let c_ = 0;
class f_ extends la {
  constructor() {
    super(...arguments), this.id = c_++;
  }
  update() {
    const { presenceContext: i, animationState: r } = this.node;
    if (!i || !r)
      return;
    const { isPresent: o, onExitComplete: u } = i;
    if (o === !this.exit)
      return;
    if (o) {
      if (this.exit === !0) {
        const { initial: d } = this.node.getProps();
        if (d && !Array.isArray(d)) {
          const { transition: h, transitionEnd: y, ...g } = ka(this.node, d) || {};
          for (const v in g)
            this.node.getValue(v)?.jump(g[v]);
        }
        this.node.blockInitialAnimation = !1, r.reset(), r.animateChanges();
      } else
        r.setActive("exit", !1);
      this.exit = void 0;
      return;
    }
    const f = this.exit = r.setActive("exit", !0);
    u && f.then(() => {
      this.exit === f && (this.exit = !0, u(this.id));
    });
  }
  mount() {
    const { register: i } = this.node.presenceContext || {};
    i && (this.unmount = i(this.id, this.node)), this.update();
  }
  unmount() {
  }
}
const d_ = {
  animation: {
    Feature: u_
  },
  exit: {
    Feature: f_
  }
};
class h_ extends la {
  constructor(i) {
    super(i), this.removeGroupControls = zn, this.removeListeners = zn, this.controls = new pO(i);
  }
  mount() {
    const { dragControls: i } = this.node.getProps();
    i && (this.removeGroupControls = i.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || zn;
  }
  update() {
    const { dragControls: i, drag: r } = this.node.getProps(), { dragControls: o, drag: u } = this.node.prevProps || {};
    i !== o && (this.removeGroupControls(), i && (this.removeGroupControls = i.subscribe(this.controls))), u && !r && this.controls.stop(void 0, void 0, u);
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Dh = (n) => (i, r) => {
  n && Lt.update(() => n(i, r), !1, !0);
};
class m_ extends la {
  constructor() {
    super(...arguments), this.removePointerDownListener = zn;
  }
  onPointerDown(i) {
    this.session = new yT(i, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      // Fixes https://github.com/motiondivision/motion/issues/2270
      contextWindow: this.node.current?.ownerDocument.defaultView
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: i, onPanStart: r, onPan: o, onPanEnd: u } = this.node.getProps();
    return {
      onSessionStart: Dh(i),
      onStart: Dh(r),
      onMove: Dh(o),
      onEnd: (f, d) => {
        delete this.session, u && Lt.postRender(() => u(f, d));
      }
    };
  }
  mount() {
    this.removePointerDownListener = xo(this.node.current, "pointerdown", (i) => this.onPointerDown(i));
  }
  update() {
    this.session?.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session?.end();
  }
}
let Rh = !1;
const sS = ({ layout: n, layoutDependency: i, layoutAnchor: r }) => ({
  layout: n,
  layoutDependency: i,
  layoutAnchor: r,
  animationType: typeof n == "string" ? n : "both"
}), oS = (n, i) => {
  const { snapshot: r } = n, o = n.getStack();
  o?.remove(n);
  const u = o?.lead;
  if (o?.prevLead === n && u.resumeFrom === n && (u.resumeFrom = u.currentAnimation = n.resumingFrom = void 0), n.options.layoutId = i, !i) {
    n.needsShow = !0;
    return;
  }
  return n.root.registerSharedNode(i, n), () => {
    const { resumeFrom: f } = n;
    f?.isPresent !== !1 && n.getStack().members.includes(f) && (f.hide(), n.resumeFrom = void 0, n.snapshot = r);
  };
};
class p_ extends x.Component {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: i, layoutGroup: r, switchLayoutGroup: o, layoutId: u } = this.props, { projection: f } = i;
    f && (r.group?.add(f), u && o?.register?.(f), Rh && f.root.didUpdate(), f.options.layoutId !== u && oS(f, u)?.(), f.addEventListener("animationComplete", () => this.safeToRemove()), f.setOptions({
      ...f.options,
      ...sS(this.props),
      onExitComplete: () => this.safeToRemove()
    })), Ou.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(i) {
    const { layoutDependency: r, layoutId: o, visualElement: u, drag: f, isPresent: d } = this.props, { projection: h } = u;
    return h && (h.isPresent = d, this.takeOver = i.layoutId !== o ? (h.willUpdate(), oS(h, o)) : void 0, h.setOptions({
      ...h.options,
      ...sS(this.props)
    }), Rh = !0, f || i.layoutDependency !== r || r === void 0 || i.isPresent !== d ? h.willUpdate() : this.safeToRemove(), i.isPresent !== d && (d ? h.promote() : h.relegate() || Lt.postRender(() => {
      h.getStack()?.members.length || this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { projection: i } = this.props.visualElement;
    i && (this.takeOver?.(), i.root.didUpdate(), Oo.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: i, layoutGroup: r, switchLayoutGroup: o } = this.props, { projection: u } = i;
    Rh = !0, u && (u.scheduleCheckAfterUnmount(), r.group?.remove(u), o?.deregister?.(u));
  }
  safeToRemove() {
    this.props.safeToRemove?.();
  }
  render() {
    return null;
  }
}
function jT(n) {
  const [i, r] = DT(), o = x.useContext(Mm);
  return E.jsx(p_, { ...n, layoutGroup: o, switchLayoutGroup: x.useContext(zT), isPresent: i, safeToRemove: r });
}
const g_ = {
  pan: {
    Feature: m_
  },
  drag: {
    Feature: h_,
    ProjectionNode: lT,
    MeasureLayout: jT
  }
};
function um(n, i, r, o) {
  const { props: u } = n, f = "while" + r;
  n.animationState && u[f] && n.animationState.setActive(f, o === "Start");
  const d = u["on" + r + o];
  d && Lt.postRender(() => d(i, mp(i)));
}
class y_ extends la {
  mount() {
    const { current: i } = this.node;
    i && (this.unmount = bO(i, (r, o) => (um(this.node, o, "Hover", "Start"), (u) => um(this.node, u, "Hover", "End"))));
  }
  unmount() {
  }
}
class v_ extends la {
  constructor() {
    super(...arguments), this.isActive = !1;
  }
  onFocus() {
    let i = !1;
    try {
      i = this.node.current.matches(":focus-visible");
    } catch {
      i = !0;
    }
    !i || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0);
  }
  onBlur() {
    !this.isActive || !this.node.animationState || (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1);
  }
  mount() {
    this.unmount = os(qa(this.node.current, "focus", () => this.onFocus()), qa(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function lS(n, i, r) {
  n.current instanceof HTMLButtonElement && n.current.disabled || um(n, i, "Tap", r);
}
class b_ extends la {
  mount() {
    const { current: i } = this.node;
    if (!i)
      return;
    const { globalTapTarget: r, propagate: o } = this.node.props;
    this.unmount = xO(i, (u, f) => (lS(this.node, f, "Start"), (d, { success: h }) => lS(this.node, d, h ? "" : "Cancel")), {
      useGlobalTarget: r,
      stopPropagation: o?.tap === !1
    });
  }
  unmount() {
  }
}
const cm = /* @__PURE__ */ new WeakMap(), Mh = /* @__PURE__ */ new WeakMap(), S_ = (n) => {
  const i = cm.get(n.target);
  i && i(n);
}, x_ = (n) => {
  n.forEach(S_);
};
function T_({ root: n, ...i }) {
  const r = n || document;
  Mh.has(r) || Mh.set(r, {});
  const o = Mh.get(r), u = JSON.stringify(i);
  return o[u] || (o[u] = new IntersectionObserver(x_, { root: n, ...i })), o[u];
}
function E_(n, i, r) {
  const o = T_(i);
  return cm.set(n, r), o.observe(n), () => {
    cm.delete(n), o.unobserve(n);
  };
}
const A_ = {
  some: 0,
  all: 1
};
class C_ extends la {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: i = {} } = this.node.getProps(), { root: r, margin: o, amount: u = "some", once: f } = i, d = {
      root: r ? r.current : void 0,
      rootMargin: o,
      threshold: typeof u == "number" ? u : A_[u]
    }, h = (y) => {
      const { isIntersecting: g } = y;
      if (this.isInView === g || (this.isInView = g, f && !g && this.hasEnteredView))
        return;
      g && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", g);
      const { onViewportEnter: v, onViewportLeave: m } = this.node.getProps(), b = g ? v : m;
      b && b(y);
    };
    this.stopObserver = E_(this.node.current, d, h);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: i, prevProps: r } = this.node;
    ["amount", "margin", "root"].some(w_(i, r)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function w_({ viewport: n = {} }, { viewport: i = {} } = {}) {
  return (r) => n[r] !== i[r];
}
const D_ = {
  inView: {
    Feature: C_
  },
  tap: {
    Feature: b_
  },
  focus: {
    Feature: v_
  },
  hover: {
    Feature: y_
  }
}, R_ = {
  layout: {
    ProjectionNode: lT,
    MeasureLayout: jT
  }
}, M_ = /* @__PURE__ */ Object.assign({}, d_, D_, g_, R_), O_ = /* @__PURE__ */ o_(M_, l_);
function VT(n) {
  const i = cs(() => ni(n)), { isStatic: r } = x.useContext(Ya);
  if (r) {
    const [, o] = x.useState(n);
    x.useEffect(() => i.on("change", o), []);
  }
  return i;
}
function __(n, i) {
  const r = VT(i()), o = () => r.set(i());
  return o(), ss(() => {
    const u = () => Lt.preRender(o, !1, !0), f = n.map((d) => d.on("change", u));
    return o(), () => {
      f.forEach((d) => d()), ei(o);
    };
  }), r;
}
function N_(n) {
  Du.current = [], n();
  const i = __(Du.current, n);
  return Du.current = void 0, i;
}
function z_(n, i, r) {
  const { isStatic: o } = x.useContext(Ya), u = () => le(n) ? n.get() : n;
  if (o)
    return N_(u);
  const f = VT(u());
  return x.useInsertionEffect(() => r(f, n, i), [f, JSON.stringify(i)]), f;
}
function pu(n, i = {}) {
  return z_(n, i, AO);
}
function gc() {
  !fp.current && fT();
  const [n] = x.useState(Zu.current);
  return n;
}
function yp(n) {
  return typeof n == "object" && !Array.isArray(n);
}
function LT(n, i, r, o) {
  return n == null ? [] : typeof n == "string" && yp(i) ? fc(n, r, o) : n instanceof NodeList ? Array.from(n) : Array.isArray(n) ? n.filter((u) => u != null) : [n];
}
function j_(n, i, r) {
  return n * (i + 1) + r * i;
}
function BT(n, i) {
  if (i.has(n))
    return i.get(n);
  const [, r, o] = n.match(/^(.+?)([+-][\d.]+)$/) || [];
  return i.has(r) ? Math.max(0, i.get(r) + parseFloat(o)) : void 0;
}
function V_(n, i, r, o) {
  return typeof i == "number" ? i : i.startsWith("-") || i.startsWith("+") ? Math.max(0, n + parseFloat(i)) : i === "<" ? r : i.startsWith("<") ? Math.max(0, r + parseFloat(i.slice(1))) : BT(i, o) ?? n;
}
function L_(n, i, r) {
  for (let o = 0; o < n.length; o++) {
    const u = n[o];
    u.at > i && u.at < r && (Ha(n, u), o--);
  }
}
function B_(n, i, r, o, u, f) {
  L_(n, u, f);
  for (let d = 0; d < i.length; d++)
    n.push({
      value: i[d],
      at: Xt(u, f, o[d]),
      easing: /* @__PURE__ */ tx(r, d)
    });
}
function U_(n, i, r = 0) {
  const o = i + 1 + i * r;
  for (let u = 0; u < n.length; u++)
    n[u] = n[u] / o;
}
function k_(n, i) {
  return n.at === i.at ? n.value === null ? 1 : i.value === null ? -1 : 0 : n.at - i.at;
}
const H_ = "easeInOut", P_ = 20;
function G_(n, { defaultTransition: i = {}, ...r } = {}, o, u, f) {
  const d = i.duration || 0.3, h = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), g = {}, v = /* @__PURE__ */ new Map();
  let m = 0, b = 0, T = 0;
  const w = (A, C) => {
    let O = C;
    const M = (z) => typeof z == "number" ? C + z : V_(b, z, m, v);
    for (let z = 0; z < A.length; z++) {
      const H = A[z];
      if (typeof H == "string") {
        v.set(H, b);
        continue;
      } else if (!Array.isArray(H)) {
        const nt = H.at === void 0 ? b : M(H.at);
        "sequence" in H ? (m = b = nt, b = w(H.sequence, nt), m = nt, O = Math.max(O, b)) : v.set(H.name, nt);
        continue;
      }
      let [I, K, N = {}] = H;
      N.at !== void 0 && (b = M(N.at));
      let j = 0;
      const Q = (nt, ot, it, vt = 0, At = 0) => {
        const at = q_(nt), { delay: U = 0, times: G = sc(at), type: F = i.type || "keyframes", repeat: Z, repeatType: k, repeatDelay: tt = 0, ...ut } = ot;
        let { ease: yt = i.ease || "easeOut", duration: D } = ot;
        it.mixer || (it.mixer = ot.mixer);
        const q = typeof U == "function" ? U(vt, At) : U, W = at.length, et = Jm(F) ? F : u?.[F || "keyframes"];
        if (W <= 2 && et) {
          let rt = 100;
          if (W === 2 && X_(at)) {
            const St = at[1] - at[0];
            rt = Math.abs(St);
          }
          const gt = {
            ...i,
            ...ut
          };
          D !== void 0 && (gt.duration = /* @__PURE__ */ He(D));
          const Ut = dx(gt, rt, et);
          yt = Ut.ease, D = Ut.duration;
        }
        D ?? (D = d);
        const ct = b + q;
        G.length === 1 && G[0] === 0 && (G[1] = 1);
        const lt = G.length - at.length;
        if (lt > 0 && yx(G, lt), at.length === 1 && at.unshift(null), Z && Z < P_) {
          const rt = D > 0 ? tt / D : 0;
          D = j_(D, Z, tt);
          const gt = [...at], Ut = [...G];
          yt = Array.isArray(yt) ? [...yt] : [yt];
          const St = [...yt], Ht = k === "reverse" || k === "mirror";
          let ue = gt, Ft = St;
          Ht && (ue = [...gt].reverse(), k === "reverse" && (Ft = [...St].reverse().map((xt) => typeof xt == "function" ? /* @__PURE__ */ jm(xt) : xt)));
          for (let xt = 0; xt < Z; xt++) {
            const Ve = Ht && xt % 2 === 0, Bn = Ve ? ue : gt, Un = Ve ? Ft : St, ca = (xt + 1) * (1 + rt);
            rt > 0 && (at.push(at[at.length - 1]), G.push(ca), yt.push("linear")), at.push(...Bn);
            for (let kn = 0; kn < Bn.length; kn++)
              G.push(Ut[kn] + ca), yt.push(kn === 0 ? "linear" : /* @__PURE__ */ tx(Un, kn - 1));
          }
          U_(G, Z, rt);
        }
        const Tt = ct + D;
        B_(it, at, yt, G, ct, Tt), j = Math.max(q + D, j), T = Math.max(Tt, T);
      };
      if (le(I)) {
        const nt = uS(I, y);
        Q(K, N, cS("default", nt));
      } else {
        const nt = LT(I, K, o, g), ot = nt.length;
        for (let it = 0; it < ot; it++) {
          K = K, N = N;
          const vt = nt[it], At = uS(vt, y);
          for (const at in K)
            Q(K[at], Y_(N, at), cS(at, At), it, ot);
        }
      }
      m = b, b += j, O = Math.max(O, b);
    }
    return O;
  };
  return w(n, 0), f && (f.duration = T, f.labels = v), y.forEach((A, C) => {
    for (const O in A) {
      const M = A[O];
      M.sort(k_);
      const z = [], H = [], I = [];
      for (let Q = 0; Q < M.length; Q++) {
        const { at: nt, value: ot, easing: it } = M[Q];
        z.push(ot), H.push(/* @__PURE__ */ ra(0, T, nt)), I.push(it || "easeOut");
      }
      H[0] !== 0 && (H.unshift(0), z.unshift(z[0]), I.unshift(H_)), H[H.length - 1] !== 1 && (H.push(1), z.push(null)), h.has(C) || h.set(C, {
        keyframes: {},
        transition: {}
      });
      const K = h.get(C);
      K.keyframes[O] = z;
      const { type: N, ...j } = i;
      K.transition[O] = {
        ...j,
        duration: T,
        ease: I,
        times: H,
        mixer: M.mixer || i.mixer,
        ...r
      };
    }
  }), h;
}
function uS(n, i) {
  return !i.has(n) && i.set(n, {}), i.get(n);
}
function cS(n, i) {
  return i[n] || (i[n] = []), i[n];
}
function q_(n) {
  return Array.isArray(n) ? n : [n];
}
function Y_(n, i) {
  return n && n[i] ? {
    ...n,
    ...n[i]
  } : { ...n };
}
const I_ = (n) => typeof n == "number", X_ = (n) => n.every(I_);
function K_(n, i) {
  return le(n) || typeof n == "number" || typeof n == "string" && !yp(i);
}
function UT(n, i, r, o) {
  const u = [];
  if (K_(n, i))
    u.push(cp(n, yp(i) && i.default || i, r && (r.default || r)));
  else {
    if (n == null)
      return u;
    const f = LT(n, i, o), d = f.length;
    for (let h = 0; h < d; h++) {
      const y = f[h], g = { ...r };
      "delay" in g && typeof g.delay == "function" && (g.delay = g.delay(h, d)), y instanceof Element ? u.push(...KM(y, i, g, uT.get(y))) : u.push(...Yx(CM(y) ?? FM, y, i, g));
    }
  }
  return u;
}
function F_(n, i, r, o) {
  const u = [], f = n.map((h) => {
    if (Array.isArray(h) && typeof h[0] == "function") {
      const y = h[0], g = ni(0);
      return g.on("change", y), h.length === 1 ? [g, [0, 1]] : h.length === 2 ? [g, [0, 1], h[1]] : [g, h[1], h[2]];
    }
    return h;
  });
  return G_(f, i, r, { spring: rc }, o).forEach(({ keyframes: h, transition: y }, g) => {
    u.push(...UT(g, h, y));
  }), u;
}
let fS = 0;
function Z_(n, i) {
  const r = [...n], o = typeof r[0] == "function" ? Math.max(1, r.length - 1) : 2;
  return r[o] = { ...r[o], at: i }, r;
}
const dS = (n, i) => i === void 0 ? n : { name: n, at: i };
function hS(n) {
  n.pause(), n.time = 0, n.stop();
}
class ns {
  /**
   * `animations` are already running animations of `items`, as
   * animate() makes them. The timeline plays these until it's first
   * changed, so it costs nothing over the animations themselves until
   * then.
   */
  constructor(i = [], r = {}, o) {
    this.options = r, this.entries = [], this.repeatIndex = 0, this.prevTime = 0, this.markers = [], this.labels = /* @__PURE__ */ new Map(), this.totalDuration = 0, this.isDirty = !1, this.isDone = !1, this.isRebuilding = !1, this.playbackSpeed = 1, this.motionScope = Wn.current, this.isKilled = !1, this.isWrapped = !1, this.stop = () => {
      this.flush(), this.group?.stop();
    }, this.isPaused = r.autoplay === !1, this.newFinished(), i.forEach((f) => this.add(f)), o ? (this.isDirty = !1, this.isWrapped = !0, this.group = new nm(o), this.watch()) : (this.invalidate(), this.flush());
    const { scope: u } = r;
    u && (u.animations.push(this), this.finished.then(() => Ha(u.animations, this)));
  }
  /**
   * Add a segment, label or timeline. `at` overrides any `at` already
   * on the segment. The item itself is the handle for `move()` and
   * `remove()`.
   */
  add(i, r) {
    return i instanceof ns && i.adopt(this), this.push({ item: i, at: r });
  }
  /**
   * Fire a callback when the playhead crosses `at`, in either direction.
   * It receives the direction: 1 forwards, -1 backwards.
   */
  call(i, r) {
    return this.push({
      item: i,
      at: r,
      marker: { name: "_m" + fS++, time: 0, callback: i }
    });
  }
  /**
   * Pause when the playhead reaches `at`.
   */
  addPause(i, r) {
    return this.push({
      item: r || {},
      at: i,
      marker: { name: "_m" + fS++, time: 0, callback: r, pause: !0 }
    });
  }
  /**
   * Change where an item starts.
   */
  move(i, r) {
    return this.entries.forEach((o) => {
      o.item === i && (o.at = r);
    }), this.invalidate();
  }
  /**
   * Remove a segment, label, callback or timeline.
   */
  remove(i) {
    return i instanceof ns && (i.parent = void 0), this.entries = this.entries.filter((r) => r.item !== i), this.invalidate();
  }
  clear() {
    return this.entries = [], this.invalidate();
  }
  /**
   * The time of a label in seconds, or `undefined` if there's no label
   * with this name.
   */
  getLabelTime(i) {
    return this.flush(), this.labels.get(i);
  }
  /**
   * Jump to a time in seconds or a label.
   */
  seek(i) {
    return this.time = this.resolve(i), this;
  }
  /**
   * Play forwards or backwards to a time or label, then pause there.
   */
  playTo(i) {
    const r = this.resolve(i), o = Math.abs(this.speed);
    return this.speed = r < this.time ? -o : o, this.stopAt = r, this.clock || this.invalidate(), this.play(), this;
  }
  reverse() {
    return this.speed = -this.speed, this.play(), this;
  }
  get progress() {
    return this.duration ? this.time / this.duration : 0;
  }
  set progress(i) {
    this.time = i * this.duration;
  }
  get time() {
    return this.active()?.time ?? 0;
  }
  set time(i) {
    this.flush(), this.prevTime = i, this.group && (this.group.time = i), this.repeatIndex = this.currentRepeat();
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(i) {
    this.playbackSpeed = i, this.group && (this.group.speed = i);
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
  attachTimeline(i) {
    return this.flush(), this.scrollTimeline = i, this.detachScroll = this.group?.attachTimeline(i), () => {
      this.scrollTimeline = void 0, this.detachScroll?.();
    };
  }
  then(i, r) {
    return this.finished.then(i, r);
  }
  /**
   * The current animations, if any are running. Skipped animations
   * (skipAnimations, reduced motion) can leave the group empty.
   */
  active() {
    return this.flush(), this.group?.animations.length ? this.group : void 0;
  }
  push(i) {
    return this.entries.push(i), this.invalidate();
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
  adopt(i) {
    this.group && (hS(this.group), this.group = void 0), this.isDirty = !1, this.parent = i;
  }
  build() {
    this.isDirty = !1, this.isWrapped = !1;
    const i = this.group;
    let r = 0;
    i && (this.isRebuilding = !0, this.scrollTimeline ? (this.detachScroll?.(), i.cancel()) : (r = i.animations.length ? i.time : 0, hS(i)), this.isRebuilding = !1);
    const { defaultTransition: o, onComplete: u, onUpdate: f, onRepeat: d, onReverseComplete: h, autoplay: y, scope: g, ...v } = this.options, m = {};
    g?.reduceMotion !== void 0 && (m.reduceMotion = g.reduceMotion), g?.skipAnimations !== void 0 && (m.skipAnimations = g.skipAnimations), Object.assign(m, v);
    const b = /* @__PURE__ */ new Map(), T = {}, w = Wn.current;
    Wn.current = this.motionScope;
    let A;
    try {
      A = F_(this.toSequence(b), { defaultTransition: o, ...m }, g, T);
    } finally {
      Wn.current = w;
    }
    const C = T.labels;
    let O = m.duration ?? T.duration;
    const M = T.duration ? O / T.duration : 1;
    if (C.forEach((H, I) => C.set(I, H * M)), this.markers = [], b.forEach((H, I) => {
      H.time = C.get(I), C.delete(I), O = Math.max(O, H.time), this.markers.push(H);
    }), this.markers.sort((H, I) => H.time - I.time), this.labels = C, this.totalDuration = O, this.clock = this.clockAnimation = void 0, this.markers.length || this.stopAt !== void 0 || f || d) {
      const H = this.clock = ni(0);
      H.on("change", (I) => H === this.clock && this.onClock(I)), A.unshift(this.clockAnimation = cp(H, [0, O], {
        ...m,
        duration: O,
        ease: "linear"
      }));
    }
    const z = this.group = new nm(A);
    r = Math.min(r, O), this.isDone && r < O && this.newFinished(), this.scrollTimeline ? this.detachScroll = z.attachTimeline(this.scrollTimeline) : (z.speed = this.playbackSpeed, this.isPaused && z.pause(), r && (z.time = r)), this.repeatIndex = this.currentRepeat(), this.prevTime = r || -1, this.watch();
  }
  toSequence(i) {
    return this.entries.map(({ item: r, at: o, marker: u }) => u ? (i.set(u.name, u), dS(u.name, o)) : r instanceof ns ? { sequence: r.toSequence(i), at: o } : typeof r == "string" ? dS(r, o) : o === void 0 ? r : Array.isArray(r) ? Z_(r, o) : { ...r, at: o });
  }
  resolve(i) {
    return this.flush(), typeof i == "number" ? i : BT(i, this.labels) ?? this.time;
  }
  /**
   * The repeat the clock is in, from its time across all repeats.
   */
  currentRepeat() {
    const { repeat: i = 0, repeatDelay: r = 0, delay: o = 0 } = this.options, u = this.totalDuration + r, f = (this.clockAnimation?.time ?? 0) - o;
    return u && f > 0 ? Math.min(i, Math.floor(f / u)) : 0;
  }
  onClock(i) {
    let r = this.prevTime;
    if (this.prevTime = i, this.isRebuilding)
      return;
    const { onUpdate: o, onRepeat: u, repeatType: f = "loop" } = this.options;
    o?.(i);
    const d = this.currentRepeat();
    if (d !== this.repeatIndex && (this.repeatIndex = d, u?.(), f === "loop")) {
      const h = this.speed > 0;
      if (this.cross(r, h ? this.totalDuration : 0))
        return;
      r = h ? -1 : 1 / 0;
    }
    this.cross(r, i);
  }
  /**
   * Fire markers between two playhead times. Returns `true` if it
   * paused.
   */
  cross(i, r) {
    if (i === r)
      return;
    const o = r > i, u = (d) => o ? d > i && d <= r : d < i && d >= r, f = o ? this.markers : [...this.markers].reverse();
    for (const d of f)
      if (u(d.time) && (d.callback?.(o ? 1 : -1), d.pause))
        return this.pauseAt(d.time);
    if (this.stopAt !== void 0 && u(this.stopAt))
      return this.pauseAt(this.stopAt), this.stopAt = void 0, !0;
  }
  pauseAt(i) {
    return this.pause(), this.time = i, !0;
  }
  watch() {
    const i = this.group;
    i.finished.then(() => {
      if (i !== this.group || this.isDone)
        return;
      this.isDone = !0;
      const { onComplete: r, onReverseComplete: o } = this.options;
      (this.speed < 0 && o || r)?.(), this.resolveFinished();
    });
  }
  newFinished() {
    this.isDone = !1, this.finished = new Promise((r) => {
      this.resolveFinished = r;
    });
    const i = this.motionScope?.add(() => {
      this.isKilled = !0, this.stop();
    });
    i && this.finished.then(i);
  }
}
function Q_(n) {
  return Array.isArray(n) && n.some(Array.isArray);
}
function J_(n = {}) {
  const { scope: i, reduceMotion: r, skipAnimations: o } = n;
  function u(f, d, h) {
    const y = Wn.current?.transition, g = {};
    r !== void 0 && (g.reduceMotion = r), o !== void 0 && (g.skipAnimations = o);
    let v;
    if (Q_(f)) {
      const m = {
        ...g,
        ...d,
        scope: i
      };
      y && (m.defaultTransition = {
        ...y,
        ...m.defaultTransition
      }), v = new ns(f, m);
    } else {
      const { onComplete: m, ...b } = h || {}, T = {
        ...g,
        ...y,
        ...b
      }, { onUpdate: w } = b, A = typeof f == "number" || typeof f == "string" && (typeof d == "string" || Array.isArray(d)) ? [
        w || (() => {
        }),
        Array.isArray(d) ? d : [f, d],
        { ...T, onUpdate: void 0 }
      ] : [f, d, T];
      v = new ns([A], { ...g, onComplete: m, scope: i }, UT(f, d, T, i));
    }
    return v;
  }
  return u;
}
const Lu = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ J_(),
  {
    /**
     * Register an effect so `animate()` can animate the subjects it
     * claims, for instance `animate.addEffect(threeEffect)`. The most
     * recently added effect is tested first. DOM elements are always
     * animated directly.
     */
    addEffect: AM,
    removeEffect: Gx
  }
);
function $_(n, i, r, o) {
  if (n == null)
    return [];
  const u = fc(n, o), f = u.length, d = [];
  for (let y = 0; y < f; y++) {
    const g = u[y], v = { ...r };
    typeof v.delay == "function" && (v.delay = v.delay(y, f));
    for (const m in i) {
      let b = i[m];
      Array.isArray(b) || (b = [b]);
      const T = {
        ...lc(v, m)
      };
      T.duration && (T.duration = /* @__PURE__ */ He(T.duration)), T.delay && (T.delay = /* @__PURE__ */ He(T.delay));
      const w = QR(g), A = ZR(m, T.pseudoElement || ""), C = w.get(A);
      C && C.stop(), d.push({
        map: w,
        key: A,
        unresolvedKeyframes: b,
        options: {
          ...T,
          element: g,
          name: m,
          allowFlatten: !v.type && !v.ease
        }
      });
    }
  }
  for (let y = 0; y < d.length; y++) {
    const { unresolvedKeyframes: g, options: v } = d[y], { element: m, name: b, pseudoElement: T } = v;
    !T && g[0] === null && (g[0] = Z1(m, b)), Ax(g), EM(g, b), !T && g.length < 2 && g.unshift(Z1(m, b)), v.keyframes = g;
  }
  const h = [];
  for (let y = 0; y < d.length; y++) {
    const { map: g, key: v, options: m } = d[y], b = new $m(m);
    g.set(v, b), b.finished.finally(() => g.delete(v)), h.push(b);
  }
  return h;
}
const W_ = (n) => {
  function i(r, o, u) {
    return new nm($_(r, o, u, n));
  }
  return i;
}, tN = /* @__PURE__ */ W_(), on = O_;
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const eN = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), kT = (...n) => n.filter((i, r, o) => !!i && i.trim() !== "" && o.indexOf(i) === r).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var nN = {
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
const iN = x.forwardRef(
  ({
    color: n = "currentColor",
    size: i = 24,
    strokeWidth: r = 2,
    absoluteStrokeWidth: o,
    className: u = "",
    children: f,
    iconNode: d,
    ...h
  }, y) => x.createElement(
    "svg",
    {
      ref: y,
      ...nN,
      width: i,
      height: i,
      stroke: n,
      strokeWidth: o ? Number(r) * 24 / Number(i) : r,
      className: kT("lucide", u),
      ...h
    },
    [
      ...d.map(([g, v]) => x.createElement(g, v)),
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
const ie = (n, i) => {
  const r = x.forwardRef(
    ({ className: o, ...u }, f) => x.createElement(iN, {
      ref: f,
      iconNode: i,
      className: kT(`lucide-${eN(n)}`, o),
      ...u
    })
  );
  return r.displayName = `${n}`, r;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const aN = ie("Activity", [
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
const rN = ie("ArrowRight", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const HT = ie("Bot", [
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
const sN = ie("Camera", [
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
const oN = ie("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PT = ie("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const $u = ie("CircleStop", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["rect", { x: "9", y: "9", width: "6", height: "6", rx: "1", key: "1ssd4o" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const lN = ie("Circle", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const uN = ie("FileVideo", [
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
const GT = ie("FolderOpen", [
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
const cN = ie("Layers", [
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
const fN = ie("LogOut", [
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
const dN = ie("Moon", [
  ["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z", key: "a7tn18" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const qT = ie("Pause", [
  ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }],
  ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const fm = ie("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const mS = ie("Radio", [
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
const YT = ie("RefreshCw", [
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
const hN = ie("Settings2", [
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
const IT = ie("SkipBack", [
  ["polygon", { points: "19 20 9 12 19 4 19 20", key: "o2sva" }],
  ["line", { x1: "5", x2: "5", y1: "19", y2: "5", key: "1ocqjk" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const mN = ie("Sun", [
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
const XT = ie("Trash2", [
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
const pN = ie("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const KT = ie("Video", [
  [
    "path",
    {
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec"
    }
  ],
  ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]
]);
var gN = Object.defineProperty, vp = (n, i) => gN(n, "name", { value: i, configurable: !0 });
function dm(n, i) {
  if (typeof n == "function")
    return n(i);
  n != null && (n.current = i);
}
vp(dm, "setRef");
function FT(...n) {
  return (i) => {
    let r = !1;
    const o = n.map((u) => {
      const f = dm(u, i);
      return !r && typeof f == "function" && (r = !0), f;
    });
    if (r)
      return () => {
        for (let u = 0; u < o.length; u++) {
          const f = o[u];
          typeof f == "function" ? f() : dm(n[u], null);
        }
      };
  };
}
vp(FT, "composeRefs");
function ne(...n) {
  return x.useCallback(FT(...n), n);
}
vp(ne, "useComposedRefs");
var yN = Object.defineProperty, cn = (n, i) => yN(n, "name", { value: i, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function sa(n) {
  const i = x.forwardRef((r, o) => {
    let { children: u, ...f } = r, d = null, h = !1;
    const y = [];
    u = eE(u), x.Children.forEach(u, (b) => {
      if (WT(b)) {
        h = !0;
        const T = b;
        let w = "child" in T.props ? T.props.child : T.props.children;
        for (; bp(w) && typeof Wu == "function"; )
          w = Wu(w._payload);
        d = bN(T, w), y.push(d?.props?.children);
      } else
        y.push(b);
    }), d ? d = x.cloneElement(d, void 0, y) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !h && x.Children.count(u) === 1 && x.isValidElement(u) && (d = u)
    );
    const g = d ? $T(d) : void 0, v = ne(o, g);
    if (!d) {
      if (u || u === 0)
        throw new Error(
          h ? TN(n) : xN(n)
        );
      return u;
    }
    const m = JT(f, d.props ?? {});
    return d.type !== x.Fragment && (m.ref = o ? v : g), x.cloneElement(d, m);
  });
  return i.displayName = `${n}.Slot`, i;
}
cn(sa, "createSlot");
var ZT = /* @__PURE__ */ sa("Slot"), QT = Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function vN(n) {
  const i = /* @__PURE__ */ cn((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return i.displayName = `${n}.Slottable`, i.__radixId = QT, i;
}
cn(vN, "createSlottable");
var bN = /* @__PURE__ */ cn((n, i) => "child" in n.props ? x.isValidElement(i) ? x.cloneElement(i, void 0, n.props.children(i.props.children)) : null : x.isValidElement(i) ? i : null, "getSlottableElementFromSlottable");
function JT(n, i) {
  const r = { ...i };
  for (const o in i) {
    const u = n[o], f = i[o];
    /^on[A-Z]/.test(o) ? u && f ? r[o] = (...h) => {
      const y = f(...h);
      return u(...h), y;
    } : u && (r[o] = u) : o === "style" ? r[o] = { ...u, ...f } : o === "className" ? r[o] = [u, f].filter(Boolean).join(" ") : o === "aria-describedby" && (r[o] = nE(f, u));
  }
  return { ...n, ...r };
}
cn(JT, "mergeProps");
function $T(n) {
  let i = Object.getOwnPropertyDescriptor(n.props, "ref")?.get, r = i && "isReactWarning" in i && i.isReactWarning;
  return r ? n.ref : (i = Object.getOwnPropertyDescriptor(n, "ref")?.get, r = i && "isReactWarning" in i && i.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
cn($T, "getElementRef");
function WT(n) {
  return x.isValidElement(n) && typeof n.type == "function" && "__radixId" in n.type && n.type.__radixId === QT;
}
cn(WT, "isSlottable");
var SN = Symbol.for("react.lazy");
function bp(n) {
  return n != null && typeof n == "object" && "$$typeof" in n && n.$$typeof === SN && "_payload" in n && tE(n._payload);
}
cn(bp, "isLazyComponent");
function tE(n) {
  return typeof n == "object" && n !== null && "then" in n;
}
cn(tE, "isPromiseLike");
function eE(n) {
  let i = n;
  for (; bp(i) && typeof Wu == "function"; )
    i = Wu(i._payload);
  return i;
}
cn(eE, "useUnwrappedLazy");
function nE(...n) {
  const i = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && i.add(o);
  return i.size > 0 ? Array.from(i).join(" ") : void 0;
}
cn(nE, "concatAriaDescribedby");
var xN = /* @__PURE__ */ cn((n) => `${n} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), TN = /* @__PURE__ */ cn((n) => `${n} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Wu = Xa[" use ".trim().toString()], EN = Object.defineProperty, AN = (n, i) => EN(n, "name", { value: i, configurable: !0 }), CN = [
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
], te = CN.reduce((n, i) => {
  const r = /* @__PURE__ */ sa(`Primitive.${i}`), o = x.forwardRef((u, f) => {
    const { asChild: d, ...h } = u, y = d ? r : i;
    return typeof window < "u" && (window[Symbol.for("radix-ui")] = !0), /* @__PURE__ */ E.jsx(y, { ...h, ref: f });
  });
  return o.displayName = `Primitive.${i}`, { ...n, [i]: o };
}, {});
function iE(n, i) {
  n && Rm.flushSync(() => n.dispatchEvent(i));
}
AN(iE, "dispatchDiscreteCustomEvent");
var wN = Object.defineProperty, Sn = (n, i) => wN(n, "name", { value: i, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function DN(n, i) {
  const r = x.createContext(i);
  r.displayName = n + "Context";
  const o = /* @__PURE__ */ Sn((f) => {
    const { children: d, ...h } = f, y = x.useMemo(() => h, Object.values(h));
    return /* @__PURE__ */ E.jsx(r.Provider, { value: y, children: d });
  }, "Provider");
  o.displayName = n + "Provider";
  function u(f, d = {}) {
    const { optional: h = !1 } = d, y = x.useContext(r);
    if (y) return y;
    if (i !== void 0) return i;
    if (!h)
      throw new Error(`\`${f}\` must be used within \`${n}\``);
  }
  return Sn(u, "useContext"), [o, u];
}
Sn(DN, "createContext");
// @__NO_SIDE_EFFECTS__
function Ci(n, i = []) {
  let r = [];
  function o(f, d) {
    const h = x.createContext(d);
    h.displayName = f + "Context";
    const y = r.length;
    r = [...r, d];
    const g = /* @__PURE__ */ Sn((m) => {
      const { scope: b, children: T, ...w } = m, A = b?.[n]?.[y] || h, C = x.useMemo(() => w, Object.values(w));
      return /* @__PURE__ */ E.jsx(A.Provider, { value: C, children: T });
    }, "Provider");
    g.displayName = f + "Provider";
    function v(m, b, T = {}) {
      const { optional: w = !1 } = T, A = b?.[n]?.[y] || h, C = x.useContext(A);
      if (C) return C;
      if (d !== void 0) return d;
      if (!w)
        throw new Error(`\`${m}\` must be used within \`${f}\``);
    }
    return Sn(v, "useContext"), [g, v];
  }
  Sn(o, "createContext");
  const u = /* @__PURE__ */ Sn(() => {
    const f = r.map((d) => x.createContext(d));
    return /* @__PURE__ */ Sn(function(h) {
      const y = h?.[n] || f;
      return x.useMemo(
        () => ({ [`__scope${n}`]: { ...h, [n]: y } }),
        [h, y]
      );
    }, "useScope");
  }, "createScope");
  return u.scopeName = n, [o, aE(u, ...i)];
}
Sn(Ci, "createContextScope");
function aE(...n) {
  const i = n[0];
  if (n.length === 1) return i;
  const r = /* @__PURE__ */ Sn(() => {
    const o = n.map((u) => ({
      useScope: u(),
      scopeName: u.scopeName
    }));
    return /* @__PURE__ */ Sn(function(f) {
      const d = o.reduce((h, { useScope: y, scopeName: g }) => {
        const m = y(f)[`__scope${g}`];
        return { ...h, ...m };
      }, {});
      return x.useMemo(() => ({ [`__scope${i.scopeName}`]: d }), [d]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = i.scopeName, r;
}
Sn(aE, "composeContextScopes");
var Tn = globalThis?.document ? x.useLayoutEffect : () => {
}, RN = Object.defineProperty, xe = (n, i) => RN(n, "name", { value: i, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function Sp(n) {
  const i = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Ci(i), [u, f] = r(
    i,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), d = /* @__PURE__ */ xe((A) => {
    const { scope: C, children: O } = A, M = x.useRef(null), z = x.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ E.jsx(u, { scope: C, itemMap: z, collectionRef: M, children: O });
  }, "CollectionProvider");
  d.displayName = i;
  const h = n + "CollectionSlot", y = /* @__PURE__ */ sa(h), g = x.forwardRef(
    (A, C) => {
      const { scope: O, children: M } = A, z = f(h, O), H = ne(C, z.collectionRef);
      return /* @__PURE__ */ E.jsx(y, { ref: H, children: M });
    }
  );
  g.displayName = h;
  const v = n + "CollectionItemSlot", m = "data-radix-collection-item", b = /* @__PURE__ */ sa(v), T = x.forwardRef(
    (A, C) => {
      const { scope: O, children: M, ...z } = A, H = x.useRef(null), I = ne(C, H), K = f(v, O);
      return x.useEffect(() => (K.itemMap.set(H, { ref: H, ...z }), () => void K.itemMap.delete(H))), /* @__PURE__ */ E.jsx(b, { [m]: "", ref: I, children: M });
    }
  );
  T.displayName = v;
  function w(A) {
    const C = f(n + "CollectionConsumer", A);
    return x.useCallback(() => {
      const M = C.collectionRef.current;
      if (!M) return [];
      const z = Array.from(M.querySelectorAll(`[${m}]`));
      return Array.from(C.itemMap.values()).sort(
        (K, N) => z.indexOf(K.ref.current) - z.indexOf(N.ref.current)
      );
    }, [C.collectionRef, C.itemMap]);
  }
  return xe(w, "useCollection"), [
    { Provider: d, Slot: g, ItemSlot: T },
    w,
    o
  ];
}
xe(Sp, "createCollection");
var pS = /* @__PURE__ */ new WeakMap(), gu = class ia extends Map {
  static {
    xe(this, "OrderedDict");
  }
  #t;
  constructor(i) {
    super(i), this.#t = [...super.keys()], pS.set(this, !0);
  }
  set(i, r) {
    return pS.get(this) && !this.has(i) && this.#t.push(i), super.set(i, r), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(i, r, o) {
    const u = this.has(r), f = u ? this.size : this.size + 1, d = xp(i), h = d >= 0 ? Math.min(d, f - 1) : Math.max(f + d, 0);
    if (u ? this.#t.indexOf(r) === h : h === this.size)
      return this.set(r, o), this;
    const y = this.#t.filter((v) => v !== r);
    y.splice(h, 0, r);
    const g = y.map((v) => [
      v,
      v === r ? o : this.get(v)
    ]);
    this.clear();
    for (const [v, m] of g)
      this.set(v, m);
    return this;
  }
  with(i, r, o) {
    const u = new ia(this);
    return u.insert(i, r, o), u;
  }
  before(i) {
    const r = this.#t.indexOf(i) - 1;
    if (!(r < 0))
      return this.entryAt(r);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(i, r, o) {
    const u = this.#t.indexOf(i);
    if (u === -1)
      return this;
    const f = this.#t.indexOf(r), d = f !== -1 && f < u ? u - 1 : u;
    return this.insert(d, r, o);
  }
  after(i) {
    let r = this.#t.indexOf(i);
    if (r = r === -1 || r === this.size - 1 ? -1 : r + 1, r !== -1)
      return this.entryAt(r);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(i, r, o) {
    const u = this.#t.indexOf(i);
    if (u === -1)
      return this;
    const f = this.#t.indexOf(r), d = f !== -1 && f <= u ? u : u + 1;
    return this.insert(d, r, o);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return this.#t = [], super.clear();
  }
  delete(i) {
    const r = super.delete(i);
    return r && this.#t.splice(this.#t.indexOf(i), 1), r;
  }
  deleteAt(i) {
    const r = this.keyAt(i);
    return r !== void 0 ? this.delete(r) : !1;
  }
  at(i) {
    const r = Bu(this.#t, i);
    if (r !== void 0)
      return this.get(r);
  }
  entryAt(i) {
    const r = Bu(this.#t, i);
    if (r !== void 0)
      return [r, this.get(r)];
  }
  indexOf(i) {
    return this.#t.indexOf(i);
  }
  keyAt(i) {
    return Bu(this.#t, i);
  }
  from(i, r) {
    const o = this.indexOf(i);
    if (o === -1)
      return;
    let u = o + r;
    return u < 0 && (u = 0), u >= this.size && (u = this.size - 1), this.at(u);
  }
  keyFrom(i, r) {
    const o = this.indexOf(i);
    if (o === -1)
      return;
    let u = o + r;
    return u < 0 && (u = 0), u >= this.size && (u = this.size - 1), this.keyAt(u);
  }
  find(i, r) {
    let o = 0;
    for (const u of this) {
      if (Reflect.apply(i, r, [u, o, this]))
        return u;
      o++;
    }
  }
  findIndex(i, r) {
    let o = 0;
    for (const u of this) {
      if (Reflect.apply(i, r, [u, o, this]))
        return o;
      o++;
    }
    return -1;
  }
  filter(i, r) {
    const o = [];
    let u = 0;
    for (const f of this)
      Reflect.apply(i, r, [f, u, this]) && o.push(f), u++;
    return new ia(o);
  }
  map(i, r) {
    const o = [];
    let u = 0;
    for (const f of this)
      o.push([f[0], Reflect.apply(i, r, [f, u, this])]), u++;
    return new ia(o);
  }
  reduce(...i) {
    const [r, o] = i, u = i.length > 1;
    if (!u && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = 0, d = o;
    for (const h of this)
      f === 0 && !u ? d = h : d = Reflect.apply(r, this, [d, h, f, this]), f++;
    return d;
  }
  reduceRight(...i) {
    const [r, o] = i, u = i.length > 1;
    if (!u && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = o;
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
  sort(i) {
    if (typeof i != "function")
      throw new TypeError("OrderedDict.sort requires a compare function");
    const r = [...this.entries()].sort(i);
    this.clear();
    for (const [o, u] of r)
      this.set(o, u);
    return this;
  }
  /**
   * Returns a copy of the dictionary with its elements sorted.
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  toSorted(i) {
    if (typeof i != "function")
      throw new TypeError("OrderedDict.toSorted requires a compare function");
    const r = [...this.entries()].sort(i);
    return new ia(r);
  }
  toReversed() {
    const i = new ia();
    for (let r = this.size - 1; r >= 0; r--) {
      const o = this.keyAt(r), u = this.get(o);
      i.set(o, u);
    }
    return i;
  }
  toSpliced(...i) {
    const r = [...this.entries()];
    return r.splice(...i), new ia(r);
  }
  slice(i, r) {
    const o = new ia();
    for (const u of this.#t.slice(i, r))
      o.set(u, this.get(u));
    return o;
  }
  every(i, r) {
    let o = 0;
    for (const u of this) {
      if (!Reflect.apply(i, r, [u, o, this]))
        return !1;
      o++;
    }
    return !0;
  }
  some(i, r) {
    let o = 0;
    for (const u of this) {
      if (Reflect.apply(i, r, [u, o, this]))
        return !0;
      o++;
    }
    return !1;
  }
};
function Bu(n, i) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(n, i);
  const r = rE(n, i);
  return r === -1 ? void 0 : n[r];
}
xe(Bu, "at");
function rE(n, i) {
  const r = n.length, o = xp(i), u = o >= 0 ? o : r + o;
  return u < 0 || u >= r ? -1 : u;
}
xe(rE, "toSafeIndex");
function xp(n) {
  return n !== n || n === 0 ? 0 : Math.trunc(n);
}
xe(xp, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function MN(n) {
  const i = n + "CollectionProvider", [r, o] = /* @__PURE__ */ Ci(i), [u, f] = r(i);
  u.displayName = n + "CollectionStableContextProvider";
  const [d, h] = r(i);
  d.displayName = n + "CollectionStatefulContextProvider";
  const y = /* @__PURE__ */ xe(({ state: K, ...N }) => K ? /* @__PURE__ */ E.jsx(v, { ...N, state: K }) : /* @__PURE__ */ E.jsx(g, { ...N }), "CollectionProvider");
  y.displayName = i;
  const g = /* @__PURE__ */ xe((K) => {
    const N = M();
    return /* @__PURE__ */ E.jsx(v, { ...K, state: N });
  }, "CollectionInit");
  g.displayName = n + "CollectionInit";
  const v = /* @__PURE__ */ xe((K) => {
    const { scope: N, children: j, state: Q } = K, nt = x.useRef(null), [ot, it] = x.useState(
      null
    ), vt = ne(nt, it), [At, at] = Q, U = x.useRef(
      new gu()
    ), G = x.useCallback(() => {
      const F = U.current;
      return lE(F) || F.sort(Uu), F;
    }, []);
    return x.useEffect(() => {
      if (!ot)
        return;
      const F = uE(() => {
        at((Z) => {
          const k = Z.toSorted(Uu);
          return k.some(([ut], yt) => Z.keyAt(yt) !== ut) ? k : Z;
        });
      });
      return F.observe(ot, {
        childList: !0,
        subtree: !0
      }), () => {
        F.disconnect();
      };
    }, [ot, at]), /* @__PURE__ */ E.jsx(
      u,
      {
        scope: N,
        collectionElementRef: vt,
        collectionElementRefObject: nt,
        getCollection: G,
        setCollection: at,
        registryRef: U,
        children: /* @__PURE__ */ E.jsx(
          d,
          {
            scope: N,
            collectionElement: ot,
            collection: At,
            children: j
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  v.displayName = n + "CollectionProviderImpl";
  const m = n + "CollectionSlot", b = /* @__PURE__ */ sa(m), T = x.forwardRef(
    (K, N) => {
      const { scope: j, children: Q } = K, nt = f(m, j), ot = ne(N, nt.collectionElementRef);
      return /* @__PURE__ */ E.jsx(b, { ref: ot, children: Q });
    }
  );
  T.displayName = m;
  const w = n + "CollectionItemSlot", A = "data-radix-collection-item", C = /* @__PURE__ */ sa(w), O = x.forwardRef(
    (K, N) => {
      const { scope: j, children: Q, ...nt } = K, ot = x.useRef(null), it = f(w, j), { setCollection: vt, registryRef: At } = it, at = x.useRef(nt);
      sE(at.current, nt) || (at.current = nt);
      const U = at.current, G = x.useCallback(
        (k) => {
          const tt = At.current;
          k ? tt.set(k, {
            ...at.current,
            element: k
          }) : ot.current && tt.delete(ot.current);
        },
        [At]
      ), F = ne(N, G, ot);
      Tn(() => {
        const k = ot.current, tt = At.current;
        k && tt.has(k) && tt.set(k, { ...U, element: k });
      }, [U, At]);
      const Z = x.useRef(null);
      return x.useEffect(() => {
        const k = ot.current, tt = Z.current;
        (tt?.element ?? null) === k && (!k || tt?.itemData === U) || (Z.current = k ? { element: k, itemData: U } : null, vt((ut) => {
          const yt = new gu(ut);
          return tt && tt.element !== k && yt.delete(tt.element), k && yt.set(k, { ...U, element: k }), yt.sort(Uu);
        }));
      }), x.useEffect(() => () => {
        const k = Z.current;
        Z.current = null, k && vt((tt) => {
          if (!tt.has(k.element))
            return tt;
          const ut = new gu(tt);
          return ut.delete(k.element), ut;
        });
      }, [vt]), /* @__PURE__ */ E.jsx(C, { [A]: "", ref: F, children: Q });
    }
  );
  O.displayName = w;
  function M() {
    return x.useState(new gu());
  }
  xe(M, "useInitCollection");
  function z(K) {
    const { collection: N } = h(n + "CollectionConsumer", K);
    return N;
  }
  xe(z, "useCollection");
  function H(K) {
    const { getCollection: N } = f(n + "CollectionConsumer", K);
    return N;
  }
  return xe(H, "useGetCollection"), [
    { Provider: y, Slot: T, ItemSlot: O },
    {
      createCollectionScope: o,
      useCollection: z,
      useGetCollection: H,
      useInitCollection: M
    }
  ];
}
xe(MN, "createCollection");
function sE(n, i) {
  if (n === i) return !0;
  if (typeof n != "object" || typeof i != "object" || n == null || i == null) return !1;
  const r = Object.keys(n), o = Object.keys(i);
  if (r.length !== o.length) return !1;
  for (const u of r)
    if (!Object.prototype.hasOwnProperty.call(i, u) || n[u] !== i[u]) return !1;
  return !0;
}
xe(sE, "shallowEqual");
function oE(n, i) {
  return !!(i.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING);
}
xe(oE, "isElementPreceding");
function lE(n) {
  let i;
  for (const r of n.keys()) {
    if (i) {
      const o = i.compareDocumentPosition(r);
      if (!(o & Node.DOCUMENT_POSITION_DISCONNECTED) && o & Node.DOCUMENT_POSITION_PRECEDING)
        return !1;
    }
    i = r;
  }
  return !0;
}
xe(lE, "isInDocumentOrder");
function Uu(n, i) {
  return !n[1].element || !i[1].element ? 0 : oE(n[1].element, i[1].element) ? -1 : 1;
}
xe(Uu, "sortByDocumentPosition");
function uE(n) {
  return new MutationObserver((r) => {
    for (const o of r)
      if (o.type === "childList") {
        n();
        return;
      }
  });
}
xe(uE, "getChildListObserver");
var ON = Object.defineProperty, ms = (n, i) => ON(n, "name", { value: i, configurable: !0 }), cE = !!(typeof window < "u" && window.document && window.document.createElement);
function Kt(n, i, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ ms(function(u) {
    if (n?.(u), r === !1 || !u || !u.defaultPrevented)
      return i?.(u);
  }, "handleEvent");
}
ms(Kt, "composeEventHandlers");
function _N(n) {
  if (!cE)
    throw new Error("Cannot access window outside of the DOM");
  return n?.ownerDocument?.defaultView ?? window;
}
ms(_N, "getOwnerWindow");
function hm(n) {
  if (!cE)
    throw new Error("Cannot access document outside of the DOM");
  return n?.ownerDocument ?? document;
}
ms(hm, "getOwnerDocument");
function fE(n, i = !1) {
  const { activeElement: r } = hm(n);
  if (!r?.nodeName)
    return null;
  if (dE(r) && r.contentDocument)
    return fE(r.contentDocument.body, i);
  if (i) {
    const o = r.getAttribute("aria-activedescendant");
    if (o) {
      const u = hm(r).getElementById(o);
      if (u)
        return u;
    }
  }
  return r;
}
ms(fE, "getActiveElement");
function dE(n) {
  return n.tagName === "IFRAME";
}
ms(dE, "isFrame");
var NN = Object.defineProperty, zN = (n, i) => NN(n, "name", { value: i, configurable: !0 }), gS = Xa[" useEffectEvent ".trim().toString()], yS = Xa[" useInsertionEffect ".trim().toString()];
function hE(n) {
  if (typeof gS == "function")
    return gS(n);
  const i = x.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof yS == "function" ? yS(() => {
    i.current = n;
  }) : Tn(() => {
    i.current = n;
  }), x.useMemo(() => ((...r) => i.current?.(...r)), []);
}
zN(hE, "useEffectEvent");
var jN = Object.defineProperty, Vo = (n, i) => jN(n, "name", { value: i, configurable: !0 }), VN = Xa[" useInsertionEffect ".trim().toString()] || Tn;
function ps({
  prop: n,
  defaultProp: i,
  onChange: r = /* @__PURE__ */ Vo(() => {
  }, "onChange"),
  caller: o
}) {
  const [u, f, d] = mE({
    defaultProp: i,
    onChange: r
  }), h = n !== void 0, y = h ? n : u, g = x.useCallback(
    (v) => {
      if (h) {
        const m = pE(v) ? v(n) : v;
        m !== n && d.current?.(m);
      } else
        f(v);
    },
    [h, n, f, d]
  );
  return [y, g];
}
Vo(ps, "useControllableState");
function mE({
  defaultProp: n,
  onChange: i
}) {
  const [r, o] = x.useState(n), u = x.useRef(r), f = x.useRef(i);
  return VN(() => {
    f.current = i;
  }, [i]), x.useEffect(() => {
    u.current !== r && (f.current?.(r), u.current = r);
  }, [r, u]), [r, o, f];
}
Vo(mE, "useUncontrolledState");
function pE(n) {
  return typeof n == "function";
}
Vo(pE, "isFunction");
var vS = Symbol("RADIX:SYNC_STATE");
function LN(n, i, r, o) {
  const { prop: u, defaultProp: f, onChange: d, caller: h } = i, y = u !== void 0, g = hE(d), v = [{ ...r, state: f }];
  o && v.push(o);
  const [m, b] = x.useReducer(
    (C, O) => {
      if (O.type === vS)
        return { ...C, state: O.state };
      const M = n(C, O);
      return y && !Object.is(M.state, C.state) && g(M.state), M;
    },
    ...v
  ), T = m.state, w = x.useRef(T);
  x.useEffect(() => {
    w.current !== T && (w.current = T, y || g(T));
  }, [T, w, y]);
  const A = x.useMemo(() => u !== void 0 ? { ...m, state: u } : m, [m, u]);
  return x.useEffect(() => {
    y && !Object.is(u, m.state) && b({ type: vS, state: u });
  }, [u, m.state, y]), [A, b];
}
Vo(LN, "useControllableStateReducer");
var BN = Object.defineProperty, Ai = (n, i) => BN(n, "name", { value: i, configurable: !0 });
function gE(n, i) {
  return x.useReducer((r, o) => i[r][o] ?? r, n);
}
Ai(gE, "useStateMachine");
var yc = /* @__PURE__ */ Ai((n) => {
  const { present: i, children: r } = n, o = yE(i), u = typeof r == "function" ? r({ present: o.isPresent }) : x.Children.only(r), f = vE(o.ref, bE(u));
  return typeof r == "function" || o.isPresent ? x.cloneElement(u, { ref: f }) : null;
}, "Presence");
function yE(n) {
  const [i, r] = x.useState(), o = x.useRef(null), u = x.useRef(n), f = x.useRef("none"), d = x.useRef(void 0), h = n ? "mounted" : "unmounted", [y, g] = gE(h, {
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
  return x.useEffect(() => {
    y === "mounted" ? (f.current = d.current ?? Kr(o.current), d.current = void 0) : f.current = "none";
  }, [y]), Tn(() => {
    const v = o.current, m = u.current;
    if (m !== n) {
      const T = f.current, w = Kr(v);
      n ? (d.current = w, g("MOUNT")) : w === "none" || v?.display === "none" ? g("UNMOUNT") : g(m && T !== w ? "ANIMATION_OUT" : "UNMOUNT"), u.current = n;
    }
  }, [n, g]), Tn(() => {
    if (i) {
      let v;
      const m = i.ownerDocument.defaultView ?? window, b = /* @__PURE__ */ Ai((w) => {
        const C = Kr(o.current).includes(CSS.escape(w.animationName));
        if (w.target === i && C && (g("ANIMATION_END"), !u.current)) {
          const O = i.style.animationFillMode;
          i.style.animationFillMode = "forwards", v = m.setTimeout(() => {
            i.style.animationFillMode === "forwards" && (i.style.animationFillMode = O);
          });
        }
      }, "handleAnimationEnd"), T = /* @__PURE__ */ Ai((w) => {
        w.target === i && (f.current = Kr(o.current));
      }, "handleAnimationStart");
      return i.addEventListener("animationstart", T), i.addEventListener("animationcancel", b), i.addEventListener("animationend", b), () => {
        m.clearTimeout(v), i.removeEventListener("animationstart", T), i.removeEventListener("animationcancel", b), i.removeEventListener("animationend", b);
      };
    } else
      g("ANIMATION_END");
  }, [i, g]), {
    isPresent: ["mounted", "unmountSuspended"].includes(y),
    ref: x.useCallback((v) => {
      if (v) {
        const m = getComputedStyle(v);
        o.current = m, d.current = Kr(m);
      } else
        o.current = null;
      r(v);
    }, [])
  };
}
Ai(yE, "usePresence");
function mm(n, i) {
  if (typeof n == "function")
    return n(i);
  n != null && (n.current = i);
}
Ai(mm, "setRef");
function vE(...n) {
  const i = x.useRef(n);
  return i.current = n, x.useCallback((r) => {
    const o = i.current;
    let u = !1;
    const f = o.map((d) => {
      const h = mm(d, r);
      return !u && typeof h == "function" && (u = !0), h;
    });
    if (u)
      return () => {
        for (let d = 0; d < f.length; d++) {
          const h = f[d];
          typeof h == "function" ? h() : mm(o[d], null);
        }
      };
  }, []);
}
Ai(vE, "useStableComposedRefs");
function Kr(n) {
  return n?.animationName || "none";
}
Ai(Kr, "getAnimationName");
function bE(n) {
  let i = Object.getOwnPropertyDescriptor(n.props, "ref")?.get, r = i && "isReactWarning" in i && i.isReactWarning;
  return r ? n.ref : (i = Object.getOwnPropertyDescriptor(n, "ref")?.get, r = i && "isReactWarning" in i && i.isReactWarning, r ? n.props.ref : n.props.ref || n.ref);
}
Ai(bE, "getElementRef");
var UN = Object.defineProperty, kN = (n, i) => UN(n, "name", { value: i, configurable: !0 }), HN = Xa[" useId ".trim().toString()] || (() => {
}), PN = 0;
function is(n) {
  const [i, r] = x.useState(HN());
  return Tn(() => {
    n || r((o) => o ?? String(PN++));
  }, [n]), n || (i ? `radix-${i}` : "");
}
kN(is, "useId");
var GN = Object.defineProperty, qN = (n, i) => GN(n, "name", { value: i, configurable: !0 }), YN = {
  LTR: "ltr"
}, IN = x.createContext(void 0);
function vc(n) {
  const i = x.useContext(IN);
  return n || i || YN.LTR;
}
qN(vc, "useDirection");
var XN = Object.defineProperty, KN = (n, i) => XN(n, "name", { value: i, configurable: !0 }), bS = Xa[" useInsertionEffect ".trim().toString()];
function Ia(n) {
  const i = x.useRef(n);
  return typeof bS == "function" ? bS(() => {
    i.current = n;
  }) : Tn(() => {
    i.current = n;
  }), x.useMemo(() => ((...r) => i.current?.(...r)), []);
}
KN(Ia, "useCallbackRef");
var FN = Object.defineProperty, we = (n, i) => FN(n, "name", { value: i, configurable: !0 }), pm = "dismissableLayer.update", ZN = "dismissableLayer.pointerDownOutside", QN = "dismissableLayer.focusOutside", SS, SE = x.createContext({
  layers: /* @__PURE__ */ new Set(),
  layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
  branches: /* @__PURE__ */ new Set(),
  // Outside elements that belong to a layer's own dismiss affordance (eg, a
  // dialog overlay). Pressing them should dismiss the layer regardless of
  // whether or not they stop propagation.
  //
  // See https://github.com/radix-ui/primitives/issues/3346
  dismissableSurfaces: /* @__PURE__ */ new Set()
}), JN = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ we(function(i, r) {
    const {
      disableOutsidePointerEvents: o = !1,
      deferPointerDownOutside: u = !1,
      onEscapeKeyDown: f,
      onPointerDownOutside: d,
      onFocusOutside: h,
      onInteractOutside: y,
      onDismiss: g,
      ...v
    } = i, m = x.useContext(SE), [b, T] = x.useState(null), w = b?.ownerDocument ?? globalThis?.document, [, A] = x.useState({}), C = ne(r, T), O = Array.from(m.layers), [M] = [
      ...m.layersWithOutsidePointerEventsDisabled
    ].slice(-1), z = M ? O.indexOf(M) : -1, H = b ? O.indexOf(b) : -1, I = m.layersWithOutsidePointerEventsDisabled.size > 0, K = H >= z, N = x.useRef(!1), j = TE(
      (it) => {
        d?.(it), y?.(it), it.defaultPrevented || g?.();
      },
      {
        ownerDocument: w,
        deferPointerDownOutside: u,
        isDeferredPointerDownOutsideRef: N,
        dismissableSurfaces: m.dismissableSurfaces,
        shouldHandlePointerDownOutside: x.useCallback(
          (it) => {
            if (!(it instanceof Node))
              return !1;
            const vt = [...m.branches].some(
              (At) => At.contains(it)
            );
            return K && !vt;
          },
          [m.branches, K]
        )
      }
    ), Q = EE((it) => {
      if (u && N.current)
        return;
      const vt = it.target;
      [...m.branches].some((at) => at.contains(vt)) || (h?.(it), y?.(it), it.defaultPrevented || g?.());
    }, w), nt = b ? H === O.length - 1 : !1, ot = Ia((it) => {
      it.key === "Escape" && (f?.(it), !it.defaultPrevented && g && (it.preventDefault(), g()));
    });
    return x.useEffect(() => {
      if (nt)
        return w.addEventListener("keydown", ot, { capture: !0 }), () => w.removeEventListener("keydown", ot, { capture: !0 });
    }, [w, nt, ot]), x.useEffect(() => {
      if (b)
        return o && (m.layersWithOutsidePointerEventsDisabled.size === 0 && (SS = w.body.style.pointerEvents, w.body.style.pointerEvents = "none"), m.layersWithOutsidePointerEventsDisabled.add(b)), m.layers.add(b), gm(), () => {
          o && (m.layersWithOutsidePointerEventsDisabled.delete(b), m.layersWithOutsidePointerEventsDisabled.size === 0 && (w.body.style.pointerEvents = SS));
        };
    }, [b, w, o, m]), x.useEffect(() => () => {
      b && (m.layers.delete(b), m.layersWithOutsidePointerEventsDisabled.delete(b), gm());
    }, [b, m]), x.useEffect(() => {
      const it = /* @__PURE__ */ we(() => A({}), "handleUpdate");
      return document.addEventListener(pm, it), () => document.removeEventListener(pm, it);
    }, []), /* @__PURE__ */ E.jsx(
      te.div,
      {
        ...v,
        ref: C,
        style: {
          pointerEvents: I ? K ? "auto" : "none" : void 0,
          ...i.style
        },
        onFocusCapture: Kt(i.onFocusCapture, Q.onFocusCapture),
        onBlurCapture: Kt(i.onBlurCapture, Q.onBlurCapture),
        onPointerDownCapture: Kt(
          i.onPointerDownCapture,
          j.onPointerDownCapture
        )
      }
    );
  }, "DismissableLayer")
);
function xE() {
  const n = x.useContext(SE), [i, r] = x.useState(null);
  return x.useEffect(() => {
    if (i)
      return n.dismissableSurfaces.add(i), () => {
        n.dismissableSurfaces.delete(i);
      };
  }, [i, n.dismissableSurfaces]), r;
}
we(xE, "useDismissableLayerSurface");
var $N = /* @__PURE__ */ we(() => !0, "IS_TRUE");
function TE(n, i) {
  const {
    ownerDocument: r = globalThis?.document,
    deferPointerDownOutside: o = !1,
    isDeferredPointerDownOutsideRef: u,
    dismissableSurfaces: f,
    shouldHandlePointerDownOutside: d = $N
  } = i, h = Ia(n), y = x.useRef(!1), g = x.useRef(!1), v = x.useRef(/* @__PURE__ */ new Map()), m = x.useRef(() => {
  });
  return x.useEffect(() => {
    function b() {
      g.current = !1, u.current = !1, v.current.clear();
    }
    we(b, "resetOutsideInteraction");
    function T() {
      return Array.from(v.current.values()).some(Boolean);
    }
    we(T, "isOutsideInteractionIntercepted");
    function w(z) {
      if (!g.current)
        return;
      const H = z.target;
      H instanceof Node && [...f].some((K) => K.contains(H)) || v.current.set(z.type, !0), z.type === "click" && window.setTimeout(() => {
        g.current && m.current();
      }, 0);
    }
    we(w, "handleInteractionCapture");
    function A(z) {
      g.current && v.current.set(z.type, !1);
    }
    we(A, "handleInteractionBubble");
    const C = /* @__PURE__ */ we((z) => {
      if (z.target && !y.current) {
        let H = function() {
          r.removeEventListener("click", m.current);
          const K = T();
          b(), K || Tp(
            ZN,
            h,
            I,
            { discrete: !0 }
          );
        };
        if (we(H, "handleAndDispatchPointerDownOutsideEvent"), !d(z.target)) {
          r.removeEventListener("click", m.current), b(), y.current = !1;
          return;
        }
        const I = { originalEvent: z };
        g.current = !0, u.current = o && z.button === 0, v.current.clear(), !o || z.button !== 0 ? H() : (r.removeEventListener("click", m.current), m.current = H, r.addEventListener("click", m.current, { once: !0 }));
      } else
        r.removeEventListener("click", m.current), b();
      y.current = !1;
    }, "handlePointerDown"), O = [
      "pointerup",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
      "click"
    ];
    for (const z of O)
      r.addEventListener(z, w, !0), r.addEventListener(z, A);
    const M = window.setTimeout(() => {
      r.addEventListener("pointerdown", C);
    }, 0);
    return () => {
      window.clearTimeout(M), r.removeEventListener("pointerdown", C), r.removeEventListener("click", m.current);
      for (const z of O)
        r.removeEventListener(z, w, !0), r.removeEventListener(z, A);
    };
  }, [
    r,
    h,
    o,
    u,
    f,
    d
  ]), {
    // ensures we check React component tree (not just DOM tree)
    onPointerDownCapture: /* @__PURE__ */ we(() => y.current = !0, "onPointerDownCapture")
  };
}
we(TE, "usePointerDownOutside");
function EE(n, i = globalThis?.document) {
  const r = Ia(n), o = x.useRef(!1);
  return x.useEffect(() => {
    const u = /* @__PURE__ */ we((f) => {
      f.target && !o.current && Tp(QN, r, { originalEvent: f }, {
        discrete: !1
      });
    }, "handleFocus");
    return i.addEventListener("focusin", u), () => i.removeEventListener("focusin", u);
  }, [i, r]), {
    onFocusCapture: /* @__PURE__ */ we(() => o.current = !0, "onFocusCapture"),
    onBlurCapture: /* @__PURE__ */ we(() => o.current = !1, "onBlurCapture")
  };
}
we(EE, "useFocusOutside");
function gm() {
  const n = new CustomEvent(pm);
  document.dispatchEvent(n);
}
we(gm, "dispatchUpdate");
function Tp(n, i, r, { discrete: o }) {
  const u = r.originalEvent.target, f = new CustomEvent(n, { bubbles: !1, cancelable: !0, detail: r });
  i && u.addEventListener(n, i, { once: !0 }), o ? iE(u, f) : u.dispatchEvent(f);
}
we(Tp, "handleAndDispatchCustomEvent");
var WN = Object.defineProperty, me = (n, i) => WN(n, "name", { value: i, configurable: !0 }), Oh = "focusScope.autoFocusOnMount", _h = "focusScope.autoFocusOnUnmount", xS = { bubbles: !1, cancelable: !0 }, t4 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ me(function(i, r) {
    const {
      loop: o = !1,
      trapped: u = !1,
      branches: f,
      onMountAutoFocus: d,
      onUnmountAutoFocus: h,
      ...y
    } = i, [g, v] = x.useState(null), m = Ia(d), b = Ia(h), T = x.useRef(null), w = ne(r, v), A = x.useRef(f);
    x.useEffect(() => {
      A.current = f;
    });
    const C = x.useCallback(
      (z) => z ? g?.contains(z) ? !0 : !!A.current?.some((H) => H.contains(z)) : !1,
      [g]
    ), O = x.useRef({
      paused: !1,
      pause() {
        this.paused = !0;
      },
      resume() {
        this.paused = !1;
      }
    }).current;
    x.useEffect(() => {
      if (u) {
        let z = function(N) {
          if (O.paused || !g) return;
          const j = N.target;
          C(j) ? T.current = j : xi(T.current, { select: !0 });
        }, H = function(N) {
          if (O.paused || !g) return;
          const j = N.relatedTarget;
          j !== null && (C(j) || xi(T.current, { select: !0 }));
        }, I = function(N) {
          if (document.activeElement === document.body)
            for (const Q of N)
              Q.removedNodes.length > 0 && xi(g);
        };
        me(z, "handleFocusIn"), me(H, "handleFocusOut"), me(I, "handleMutations"), document.addEventListener("focusin", z), document.addEventListener("focusout", H);
        const K = new MutationObserver(I);
        return g && K.observe(g, { childList: !0, subtree: !0 }), () => {
          document.removeEventListener("focusin", z), document.removeEventListener("focusout", H), K.disconnect();
        };
      }
    }, [u, g, O.paused, C]), x.useEffect(() => {
      if (g) {
        TS.add(O);
        const z = document.activeElement;
        if (!g.contains(z)) {
          const I = new CustomEvent(Oh, xS);
          g.addEventListener(Oh, m), g.dispatchEvent(I), I.defaultPrevented || (DE(NE(Ep(g)), { select: !0 }), document.activeElement === z && xi(g));
        }
        return () => {
          g.removeEventListener(Oh, m);
          const I = g.ownerDocument, K = CustomEvent;
          setTimeout(() => {
            const N = new K(_h, xS);
            g.addEventListener(_h, b), g.dispatchEvent(N), N.defaultPrevented || xi(z ?? I.body, { select: !0 }), g.removeEventListener(_h, b), TS.remove(O);
          }, 0);
        };
      }
    }, [g, m, b, O]);
    const M = x.useCallback(
      (z) => {
        if (!o && !u || O.paused) return;
        const H = z.key === "Tab" && !z.altKey && !z.ctrlKey && !z.metaKey, I = document.activeElement;
        if (H && I) {
          const K = z.currentTarget, [N, j] = RE(K);
          N && j ? !z.shiftKey && I === j ? (z.preventDefault(), o && xi(N, { select: !0 })) : z.shiftKey && I === N && (z.preventDefault(), o && xi(j, { select: !0 })) : I === K && z.preventDefault();
        }
      },
      [o, u, O.paused]
    );
    return /* @__PURE__ */ E.jsx(te.div, { tabIndex: -1, ...y, ref: w, onKeyDown: M });
  }, "FocusScope")
), AE = x.createContext(null);
function CE({ registry: n, children: i }) {
  return n ? /* @__PURE__ */ E.jsx(AE.Provider, { value: n, children: i }) : i;
}
me(CE, "FocusScopeBranchProvider");
function wE() {
  const [n, i] = x.useState([]), r = x.useMemo(
    () => ({
      add: /* @__PURE__ */ me((o) => i((u) => u.includes(o) ? u : [...u, o]), "add"),
      remove: /* @__PURE__ */ me((o) => i((u) => u.filter((f) => f !== o)), "remove")
    }),
    []
  );
  return { nodes: n, registry: r };
}
me(wE, "useFocusScopeBranchRegistry");
function e4(n) {
  const i = x.useContext(AE);
  x.useEffect(() => {
    if (!(!n || !i))
      return i.add(n), () => i.remove(n);
  }, [n, i]);
}
me(e4, "useFocusScopeBranch");
function DE(n, { select: i = !1 } = {}) {
  const r = document.activeElement;
  for (const o of n)
    if (xi(o, { select: i }), document.activeElement !== r) return;
}
me(DE, "focusFirst");
function RE(n) {
  const i = Ep(n), r = ym(i, n), o = ym(i.reverse(), n);
  return [r, o];
}
me(RE, "getTabbableEdges");
function Ep(n) {
  const i = [], o = n.ownerDocument.createTreeWalker(n, NodeFilter.SHOW_ELEMENT, {
    acceptNode: /* @__PURE__ */ me((u) => {
      const f = u.tagName === "INPUT" && u.type === "hidden";
      return u.disabled || u.hidden || f ? NodeFilter.FILTER_SKIP : u.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }, "acceptNode")
  });
  for (; o.nextNode(); )
    i.push(o.currentNode);
  return i;
}
me(Ep, "getTabbableCandidates");
function ym(n, i) {
  const r = typeof i.checkVisibility == "function" && i.checkVisibility({ checkVisibilityCSS: !0 });
  for (const o of n)
    if (!(r ? !o.checkVisibility({ checkVisibilityCSS: !0 }) : ME(o, { upTo: i })))
      return o;
}
me(ym, "findVisible");
function ME(n, { upTo: i }) {
  if (getComputedStyle(n).visibility === "hidden") return !0;
  for (; n; ) {
    if (i !== void 0 && n === i) return !1;
    if (getComputedStyle(n).display === "none") return !0;
    n = n.parentElement;
  }
  return !1;
}
me(ME, "isHidden");
function OE(n) {
  return n.tagName === "INPUT" && typeof n.select == "function";
}
me(OE, "isSelectableInput");
function xi(n, { select: i = !1 } = {}) {
  if (n && n.focus) {
    const o = (n.ownerDocument ?? document).activeElement;
    n.focus({ preventScroll: !0 }), n !== o && OE(n) && i && n.select();
  }
}
me(xi, "focus");
var TS = _E();
function _E() {
  let n = [];
  return {
    add(i) {
      const r = n[0];
      i !== r && r?.pause(), n = vm(n, i), n.unshift(i);
    },
    remove(i) {
      n = vm(n, i), n[0]?.resume();
    }
  };
}
me(_E, "createFocusScopesStack");
function vm(n, i) {
  const r = [...n], o = r.indexOf(i);
  return o !== -1 && r.splice(o, 1), r;
}
me(vm, "arrayRemove");
function NE(n) {
  return n.filter((i) => i.tagName !== "A");
}
me(NE, "removeLinks");
var n4 = Object.defineProperty, i4 = (n, i) => n4(n, "name", { value: i, configurable: !0 }), a4 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ i4(function(i, r) {
    const { container: o, ...u } = i, [f, d] = x.useState(!1);
    Tn(() => d(!0), []);
    const h = o || f && globalThis?.document?.body;
    return h ? Rm.createPortal(/* @__PURE__ */ E.jsx(te.div, { ...u, ref: r }), h) : null;
  }, "Portal")
), r4 = Object.defineProperty, Ap = (n, i) => r4(n, "name", { value: i, configurable: !0 }), yu = 0, Hr = null;
function s4(n) {
  return Cp(), n.children;
}
Ap(s4, "FocusGuards");
function Cp() {
  x.useEffect(() => {
    Hr || (Hr = { start: bm(), end: bm() });
    const { start: n, end: i } = Hr;
    return document.body.firstElementChild !== n && document.body.insertAdjacentElement("afterbegin", n), document.body.lastElementChild !== i && document.body.insertAdjacentElement("beforeend", i), yu++, () => {
      yu === 1 && (Hr?.start.remove(), Hr?.end.remove(), Hr = null), yu = Math.max(0, yu - 1);
    };
  }, []);
}
Ap(Cp, "useFocusGuards");
function bm() {
  const n = document.createElement("span");
  return n.setAttribute("data-radix-focus-guard", ""), n.tabIndex = 0, n.style.outline = "none", n.style.opacity = "0", n.style.position = "fixed", n.style.pointerEvents = "none", n;
}
Ap(bm, "createFocusGuard");
var $n = function() {
  return $n = Object.assign || function(i) {
    for (var r, o = 1, u = arguments.length; o < u; o++) {
      r = arguments[o];
      for (var f in r) Object.prototype.hasOwnProperty.call(r, f) && (i[f] = r[f]);
    }
    return i;
  }, $n.apply(this, arguments);
};
function zE(n, i) {
  var r = {};
  for (var o in n) Object.prototype.hasOwnProperty.call(n, o) && i.indexOf(o) < 0 && (r[o] = n[o]);
  if (n != null && typeof Object.getOwnPropertySymbols == "function")
    for (var u = 0, o = Object.getOwnPropertySymbols(n); u < o.length; u++)
      i.indexOf(o[u]) < 0 && Object.prototype.propertyIsEnumerable.call(n, o[u]) && (r[o[u]] = n[o[u]]);
  return r;
}
function o4(n, i, r) {
  if (r || arguments.length === 2) for (var o = 0, u = i.length, f; o < u; o++)
    (f || !(o in i)) && (f || (f = Array.prototype.slice.call(i, 0, o)), f[o] = i[o]);
  return n.concat(f || Array.prototype.slice.call(i));
}
var ku = "right-scroll-bar-position", Hu = "width-before-scroll-bar", l4 = "with-scroll-bars-hidden", u4 = "--removed-body-scroll-bar-size";
function Nh(n, i) {
  return typeof n == "function" ? n(i) : n && (n.current = i), n;
}
function c4(n, i) {
  var r = x.useState(function() {
    return {
      // value
      value: n,
      // last callback
      callback: i,
      // "memoized" public interface
      facade: {
        get current() {
          return r.value;
        },
        set current(o) {
          var u = r.value;
          u !== o && (r.value = o, r.callback(o, u));
        }
      }
    };
  })[0];
  return r.callback = i, r.facade;
}
var f4 = typeof window < "u" ? x.useLayoutEffect : x.useEffect, ES = /* @__PURE__ */ new WeakMap();
function d4(n, i) {
  var r = c4(null, function(o) {
    return n.forEach(function(u) {
      return Nh(u, o);
    });
  });
  return f4(function() {
    var o = ES.get(r);
    if (o) {
      var u = new Set(o), f = new Set(n), d = r.current;
      u.forEach(function(h) {
        f.has(h) || Nh(h, null);
      }), f.forEach(function(h) {
        u.has(h) || Nh(h, d);
      });
    }
    ES.set(r, n);
  }, [n]), r;
}
function h4(n) {
  return n;
}
function m4(n, i) {
  i === void 0 && (i = h4);
  var r = [], o = !1, u = {
    read: function() {
      if (o)
        throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
      return r.length ? r[r.length - 1] : n;
    },
    useMedium: function(f) {
      var d = i(f, o);
      return r.push(d), function() {
        r = r.filter(function(h) {
          return h !== d;
        });
      };
    },
    assignSyncMedium: function(f) {
      for (o = !0; r.length; ) {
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
      o = !0;
      var d = [];
      if (r.length) {
        var h = r;
        r = [], h.forEach(f), d = r;
      }
      var y = function() {
        var v = d;
        d = [], v.forEach(f);
      }, g = function() {
        return Promise.resolve().then(y);
      };
      g(), r = {
        push: function(v) {
          d.push(v), g();
        },
        filter: function(v) {
          return d = d.filter(v), r;
        }
      };
    }
  };
  return u;
}
function p4(n) {
  n === void 0 && (n = {});
  var i = m4(null);
  return i.options = $n({ async: !0, ssr: !1 }, n), i;
}
var jE = function(n) {
  var i = n.sideCar, r = zE(n, ["sideCar"]);
  if (!i)
    throw new Error("Sidecar: please provide `sideCar` property to import the right car");
  var o = i.read();
  if (!o)
    throw new Error("Sidecar medium not found");
  return x.createElement(o, $n({}, r));
};
jE.isSideCarExport = !0;
function g4(n, i) {
  return n.useMedium(i), jE;
}
var VE = p4(), zh = function() {
}, bc = x.forwardRef(function(n, i) {
  var r = x.useRef(null), o = x.useState({
    onScrollCapture: zh,
    onWheelCapture: zh,
    onTouchMoveCapture: zh
  }), u = o[0], f = o[1], d = n.forwardProps, h = n.children, y = n.className, g = n.removeScrollBar, v = n.enabled, m = n.shards, b = n.sideCar, T = n.noRelative, w = n.noIsolation, A = n.inert, C = n.allowPinchZoom, O = n.as, M = O === void 0 ? "div" : O, z = n.gapMode, H = zE(n, ["forwardProps", "children", "className", "removeScrollBar", "enabled", "shards", "sideCar", "noRelative", "noIsolation", "inert", "allowPinchZoom", "as", "gapMode"]), I = b, K = d4([r, i]), N = $n($n({}, H), u);
  return x.createElement(
    x.Fragment,
    null,
    v && x.createElement(I, { sideCar: VE, removeScrollBar: g, shards: m, noRelative: T, noIsolation: w, inert: A, setCallbacks: f, allowPinchZoom: !!C, lockRef: r, gapMode: z }),
    d ? x.cloneElement(x.Children.only(h), $n($n({}, N), { ref: K })) : x.createElement(M, $n({}, N, { className: y, ref: K }), h)
  );
});
bc.defaultProps = {
  enabled: !0,
  removeScrollBar: !0,
  inert: !1
};
bc.classNames = {
  fullWidth: Hu,
  zeroRight: ku
};
var y4 = function() {
  if (typeof __webpack_nonce__ < "u")
    return __webpack_nonce__;
};
function v4() {
  if (!document)
    return null;
  var n = document.createElement("style");
  n.type = "text/css";
  var i = y4();
  return i && n.setAttribute("nonce", i), n;
}
function b4(n, i) {
  n.styleSheet ? n.styleSheet.cssText = i : n.appendChild(document.createTextNode(i));
}
function S4(n) {
  var i = document.head || document.getElementsByTagName("head")[0];
  i.appendChild(n);
}
var x4 = function() {
  var n = 0, i = null;
  return {
    add: function(r) {
      n == 0 && (i = v4()) && (b4(i, r), S4(i)), n++;
    },
    remove: function() {
      n--, !n && i && (i.parentNode && i.parentNode.removeChild(i), i = null);
    }
  };
}, T4 = function() {
  var n = x4();
  return function(i, r) {
    x.useEffect(function() {
      return n.add(i), function() {
        n.remove();
      };
    }, [i && r]);
  };
}, LE = function() {
  var n = T4(), i = function(r) {
    var o = r.styles, u = r.dynamic;
    return n(o, u), null;
  };
  return i;
}, E4 = {
  left: 0,
  top: 0,
  right: 0,
  gap: 0
}, jh = function(n) {
  return parseInt(n || "", 10) || 0;
}, A4 = function(n) {
  var i = window.getComputedStyle(document.body), r = i[n === "padding" ? "paddingLeft" : "marginLeft"], o = i[n === "padding" ? "paddingTop" : "marginTop"], u = i[n === "padding" ? "paddingRight" : "marginRight"];
  return [jh(r), jh(o), jh(u)];
}, C4 = function(n) {
  if (n === void 0 && (n = "margin"), typeof window > "u")
    return E4;
  var i = A4(n), r = document.documentElement.clientWidth, o = window.innerWidth;
  return {
    left: i[0],
    top: i[1],
    right: i[2],
    gap: Math.max(0, o - r + i[2] - i[0])
  };
}, w4 = LE(), as = "data-scroll-locked", D4 = function(n, i, r, o) {
  var u = n.left, f = n.top, d = n.right, h = n.gap;
  return r === void 0 && (r = "margin"), `
  .`.concat(l4, ` {
   overflow: hidden `).concat(o, `;
   padding-right: `).concat(h, "px ").concat(o, `;
  }
  body[`).concat(as, `] {
    overflow: hidden `).concat(o, `;
    overscroll-behavior: contain;
    `).concat([
    i && "position: relative ".concat(o, ";"),
    r === "margin" && `
    padding-left: `.concat(u, `px;
    padding-top: `).concat(f, `px;
    padding-right: `).concat(d, `px;
    margin-left:0;
    margin-top:0;
    margin-right: `).concat(h, "px ").concat(o, `;
    `),
    r === "padding" && "padding-right: ".concat(h, "px ").concat(o, ";")
  ].filter(Boolean).join(""), `
  }
  
  .`).concat(ku, ` {
    right: `).concat(h, "px ").concat(o, `;
  }
  
  .`).concat(Hu, ` {
    margin-right: `).concat(h, "px ").concat(o, `;
  }
  
  .`).concat(ku, " .").concat(ku, ` {
    right: 0 `).concat(o, `;
  }
  
  .`).concat(Hu, " .").concat(Hu, ` {
    margin-right: 0 `).concat(o, `;
  }
  
  body[`).concat(as, `] {
    `).concat(u4, ": ").concat(h, `px;
  }
`);
}, AS = function() {
  var n = parseInt(document.body.getAttribute(as) || "0", 10);
  return isFinite(n) ? n : 0;
}, R4 = function() {
  x.useEffect(function() {
    return document.body.setAttribute(as, (AS() + 1).toString()), function() {
      var n = AS() - 1;
      n <= 0 ? document.body.removeAttribute(as) : document.body.setAttribute(as, n.toString());
    };
  }, []);
}, M4 = function(n) {
  var i = n.noRelative, r = n.noImportant, o = n.gapMode, u = o === void 0 ? "margin" : o;
  R4();
  var f = x.useMemo(function() {
    return C4(u);
  }, [u]);
  return x.createElement(w4, { styles: D4(f, !i, u, r ? "" : "!important") });
}, Sm = !1;
if (typeof window < "u")
  try {
    var vu = Object.defineProperty({}, "passive", {
      get: function() {
        return Sm = !0, !0;
      }
    });
    window.addEventListener("test", vu, vu), window.removeEventListener("test", vu, vu);
  } catch {
    Sm = !1;
  }
var Pr = Sm ? { passive: !1 } : !1, O4 = function(n) {
  return n.tagName === "TEXTAREA";
}, BE = function(n, i) {
  if (!(n instanceof Element))
    return !1;
  var r = window.getComputedStyle(n);
  return (
    // not-not-scrollable
    r[i] !== "hidden" && // contains scroll inside self
    !(r.overflowY === r.overflowX && !O4(n) && r[i] === "visible")
  );
}, _4 = function(n) {
  return BE(n, "overflowY");
}, N4 = function(n) {
  return BE(n, "overflowX");
}, CS = function(n, i) {
  var r = i.ownerDocument, o = i;
  do {
    typeof ShadowRoot < "u" && o instanceof ShadowRoot && (o = o.host);
    var u = UE(n, o);
    if (u) {
      var f = kE(n, o), d = f[1], h = f[2];
      if (d > h)
        return !0;
    }
    o = o.parentNode;
  } while (o && o !== r.body);
  return !1;
}, z4 = function(n) {
  var i = n.scrollTop, r = n.scrollHeight, o = n.clientHeight;
  return [
    i,
    r,
    o
  ];
}, j4 = function(n) {
  var i = n.scrollLeft, r = n.scrollWidth, o = n.clientWidth;
  return [
    i,
    r,
    o
  ];
}, UE = function(n, i) {
  return n === "v" ? _4(i) : N4(i);
}, kE = function(n, i) {
  return n === "v" ? z4(i) : j4(i);
}, V4 = function(n, i) {
  return n === "h" && i === "rtl" ? -1 : 1;
}, L4 = function(n, i, r, o, u) {
  var f = V4(n, window.getComputedStyle(i).direction), d = f * o, h = r.target, y = i.contains(h), g = !1, v = d > 0, m = 0, b = 0;
  do {
    if (!h)
      break;
    var T = kE(n, h), w = T[0], A = T[1], C = T[2], O = A - C - f * w;
    (w || O) && UE(n, h) && (m += O, b += w);
    var M = h.parentNode;
    h = M && M.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? M.host : M;
  } while (
    // portaled content
    !y && h !== document.body || // self content
    y && (i.contains(h) || i === h)
  );
  return (v && Math.abs(m) < 1 || !v && Math.abs(b) < 1) && (g = !0), g;
}, bu = function(n) {
  return "changedTouches" in n ? [n.changedTouches[0].clientX, n.changedTouches[0].clientY] : [0, 0];
}, wS = function(n) {
  return [n.deltaX, n.deltaY];
}, DS = function(n) {
  return n && "current" in n ? n.current : n;
}, B4 = function(n, i) {
  return n[0] === i[0] && n[1] === i[1];
}, U4 = function(n) {
  return `
  .block-interactivity-`.concat(n, ` {pointer-events: none;}
  .allow-interactivity-`).concat(n, ` {pointer-events: all;}
`);
}, k4 = 0, Gr = [];
function H4(n) {
  var i = x.useRef([]), r = x.useRef([0, 0]), o = x.useRef(), u = x.useState(k4++)[0], f = x.useState(LE)[0], d = x.useRef(n);
  x.useEffect(function() {
    d.current = n;
  }, [n]), x.useEffect(function() {
    if (n.inert) {
      document.body.classList.add("block-interactivity-".concat(u));
      var A = o4([n.lockRef.current], (n.shards || []).map(DS), !0).filter(Boolean);
      return A.forEach(function(C) {
        return C.classList.add("allow-interactivity-".concat(u));
      }), function() {
        document.body.classList.remove("block-interactivity-".concat(u)), A.forEach(function(C) {
          return C.classList.remove("allow-interactivity-".concat(u));
        });
      };
    }
  }, [n.inert, n.lockRef.current, n.shards]);
  var h = x.useCallback(function(A, C) {
    if ("touches" in A && A.touches.length === 2 || A.type === "wheel" && A.ctrlKey)
      return !d.current.allowPinchZoom;
    var O = bu(A), M = r.current, z = "deltaX" in A ? A.deltaX : M[0] - O[0], H = "deltaY" in A ? A.deltaY : M[1] - O[1], I, K = A.target, N = Math.abs(z) > Math.abs(H) ? "h" : "v";
    if ("touches" in A && N === "h" && K.type === "range")
      return !1;
    var j = window.getSelection(), Q = j && j.anchorNode, nt = Q ? Q === K || Q.contains(K) : !1;
    if (nt)
      return !1;
    var ot = CS(N, K);
    if (!ot)
      return !0;
    if (ot ? I = N : (I = N === "v" ? "h" : "v", ot = CS(N, K)), !ot)
      return !1;
    if (!o.current && "changedTouches" in A && (z || H) && (o.current = I), !I)
      return !0;
    var it = o.current || I;
    return L4(it, C, A, it === "h" ? z : H);
  }, []), y = x.useCallback(function(A) {
    var C = A;
    if (!(!Gr.length || Gr[Gr.length - 1] !== f)) {
      var O = "deltaY" in C ? wS(C) : bu(C), M = i.current.filter(function(I) {
        return I.name === C.type && (I.target === C.target || C.target === I.shadowParent) && B4(I.delta, O);
      })[0];
      if (M && M.should) {
        C.cancelable && C.preventDefault();
        return;
      }
      if (!M) {
        var z = (d.current.shards || []).map(DS).filter(Boolean).filter(function(I) {
          return I.contains(C.target);
        }), H = z.length > 0 ? h(C, z[0]) : !d.current.noIsolation;
        H && C.cancelable && C.preventDefault();
      }
    }
  }, []), g = x.useCallback(function(A, C, O, M) {
    var z = { name: A, delta: C, target: O, should: M, shadowParent: P4(O) };
    i.current.push(z), setTimeout(function() {
      i.current = i.current.filter(function(H) {
        return H !== z;
      });
    }, 1);
  }, []), v = x.useCallback(function(A) {
    r.current = bu(A), o.current = void 0;
  }, []), m = x.useCallback(function(A) {
    g(A.type, wS(A), A.target, h(A, n.lockRef.current));
  }, []), b = x.useCallback(function(A) {
    g(A.type, bu(A), A.target, h(A, n.lockRef.current));
  }, []);
  x.useEffect(function() {
    return Gr.push(f), n.setCallbacks({
      onScrollCapture: m,
      onWheelCapture: m,
      onTouchMoveCapture: b
    }), document.addEventListener("wheel", y, Pr), document.addEventListener("touchmove", y, Pr), document.addEventListener("touchstart", v, Pr), function() {
      Gr = Gr.filter(function(A) {
        return A !== f;
      }), document.removeEventListener("wheel", y, Pr), document.removeEventListener("touchmove", y, Pr), document.removeEventListener("touchstart", v, Pr);
    };
  }, []);
  var T = n.removeScrollBar, w = n.inert;
  return x.createElement(
    x.Fragment,
    null,
    w ? x.createElement(f, { styles: U4(u) }) : null,
    T ? x.createElement(M4, { noRelative: n.noRelative, gapMode: n.gapMode }) : null
  );
}
function P4(n) {
  for (var i = null; n !== null; )
    n instanceof ShadowRoot && (i = n.host, n = n.host), n = n.parentNode;
  return i;
}
const G4 = g4(VE, H4);
var HE = x.forwardRef(function(n, i) {
  return x.createElement(bc, $n({}, n, { ref: i, sideCar: G4 }));
});
HE.classNames = bc.classNames;
var q4 = function(n) {
  if (typeof document > "u")
    return null;
  var i = Array.isArray(n) ? n[0] : n;
  return i.ownerDocument.body;
}, qr = /* @__PURE__ */ new WeakMap(), Su = /* @__PURE__ */ new WeakMap(), xu = {}, Vh = 0, PE = function(n) {
  return n && (n.host || PE(n.parentNode));
}, Y4 = function(n, i) {
  return i.map(function(r) {
    if (n.contains(r))
      return r;
    var o = PE(r);
    return o && n.contains(o) ? o : (console.error("aria-hidden", r, "in not contained inside", n, ". Doing nothing"), null);
  }).filter(function(r) {
    return !!r;
  });
}, I4 = function(n, i, r, o) {
  var u = Y4(i, Array.isArray(n) ? n : [n]);
  xu[r] || (xu[r] = /* @__PURE__ */ new WeakMap());
  var f = xu[r], d = [], h = /* @__PURE__ */ new Set(), y = new Set(u), g = function(m) {
    !m || h.has(m) || (h.add(m), g(m.parentNode));
  };
  u.forEach(g);
  var v = function(m) {
    !m || y.has(m) || Array.prototype.forEach.call(m.children, function(b) {
      if (h.has(b))
        v(b);
      else
        try {
          var T = b.getAttribute(o), w = T !== null && T !== "false", A = (qr.get(b) || 0) + 1, C = (f.get(b) || 0) + 1;
          qr.set(b, A), f.set(b, C), d.push(b), A === 1 && w && Su.set(b, !0), C === 1 && b.setAttribute(r, "true"), w || b.setAttribute(o, "true");
        } catch (O) {
          console.error("aria-hidden: cannot operate on ", b, O);
        }
    });
  };
  return v(i), h.clear(), Vh++, function() {
    d.forEach(function(m) {
      var b = qr.get(m) - 1, T = f.get(m) - 1;
      qr.set(m, b), f.set(m, T), b || (Su.has(m) || m.removeAttribute(o), Su.delete(m)), T || m.removeAttribute(r);
    }), Vh--, Vh || (qr = /* @__PURE__ */ new WeakMap(), qr = /* @__PURE__ */ new WeakMap(), Su = /* @__PURE__ */ new WeakMap(), xu = {});
  };
}, X4 = function(n, i, r) {
  r === void 0 && (r = "data-aria-hidden");
  var o = Array.from(Array.isArray(n) ? n : [n]), u = q4(n);
  return u ? (o.push.apply(o, Array.from(u.querySelectorAll("[aria-live], script"))), I4(o, u, r, "aria-hidden")) : function() {
    return null;
  };
}, K4 = Object.defineProperty, Fe = (n, i) => K4(n, "name", { value: i, configurable: !0 }), wp = "Dialog", [GE, qE] = /* @__PURE__ */ Ci(wp), [F4, Ln] = GE(wp), YE = /* @__PURE__ */ Fe((n) => {
  const {
    __scopeDialog: i,
    children: r,
    open: o,
    defaultOpen: u,
    onOpenChange: f,
    modal: d = !0
  } = n, h = x.useRef(null), y = x.useRef(null), { nodes: g, registry: v } = wE(), [m, b] = ps({
    prop: o,
    defaultProp: u ?? !1,
    onChange: f,
    caller: wp
  }), [T, w] = x.useState(0), [A, C] = x.useState(0);
  return /* @__PURE__ */ E.jsx(
    F4,
    {
      scope: i,
      triggerRef: h,
      contentRef: y,
      contentId: is(),
      titleId: is(),
      descriptionId: is(),
      titlePresent: T > 0,
      descriptionPresent: A > 0,
      setTitleCount: w,
      setDescriptionCount: C,
      open: m,
      onOpenChange: b,
      onOpenToggle: x.useCallback(() => b((O) => !O), [b]),
      modal: d,
      branchNodes: g,
      branchRegistry: v,
      children: r
    }
  );
}, "Dialog"), Z4 = "DialogTrigger", Q4 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Fe(function(i, r) {
    const { __scopeDialog: o, ...u } = i, f = Ln(Z4, o), d = ne(r, f.triggerRef);
    return /* @__PURE__ */ E.jsx(
      te.button,
      {
        type: "button",
        "aria-haspopup": "dialog",
        "aria-expanded": f.open,
        "aria-controls": f.open ? f.contentId : void 0,
        "data-state": Sc(f.open),
        ...u,
        ref: d,
        onClick: Kt(i.onClick, f.onOpenToggle)
      }
    );
  }, "DialogTrigger")
), IE = "DialogPortal", [J4, XE] = GE(IE, {
  forceMount: void 0
}), KE = /* @__PURE__ */ Fe((n) => {
  const { __scopeDialog: i, forceMount: r, children: o, container: u } = n, f = Ln(IE, i);
  return /* @__PURE__ */ E.jsx(J4, { scope: i, forceMount: r, children: x.Children.map(o, (d) => /* @__PURE__ */ E.jsx(yc, { present: r || f.open, children: /* @__PURE__ */ E.jsx(a4, { asChild: !0, container: u, children: d }) })) });
}, "DialogPortal"), xm = "DialogOverlay", $4 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Fe(function(i, r) {
    const o = XE(xm, i.__scopeDialog), { forceMount: u = o.forceMount, ...f } = i, d = Ln(xm, i.__scopeDialog);
    return d.modal ? /* @__PURE__ */ E.jsx(yc, { present: u || d.open, children: /* @__PURE__ */ E.jsx(t5, { ...f, ref: r }) }) : null;
  }, "DialogOverlay")
), W4 = /* @__PURE__ */ sa("DialogOverlay.RemoveScroll"), t5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fe(function(i, r) {
    const { __scopeDialog: o, ...u } = i, f = Ln(xm, o), d = xE(), h = ne(r, d);
    return (
      // Make sure `Content` is scrollable even when it doesn't live inside
      // `RemoveScroll` (eg. when `Overlay` and `Content` are siblings). Nested
      // layers are registered as branches and added as shards so they remain
      // scrollable too. See https://github.com/radix-ui/primitives/issues/3423
      /* @__PURE__ */ E.jsx(
        HE,
        {
          as: W4,
          allowPinchZoom: !0,
          shards: x.useMemo(
            () => [f.contentRef, ...f.branchNodes.map((y) => ({ current: y }))],
            [f.contentRef, f.branchNodes]
          ),
          children: /* @__PURE__ */ E.jsx(
            te.div,
            {
              "data-state": Sc(f.open),
              ...u,
              ref: h,
              style: { pointerEvents: "auto", ...u.style }
            }
          )
        }
      )
    );
  }, "DialogOverlayImpl")
), No = "DialogContent", FE = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Fe(function(i, r) {
    const o = XE(No, i.__scopeDialog), { forceMount: u = o.forceMount, ...f } = i, d = Ln(No, i.__scopeDialog);
    return /* @__PURE__ */ E.jsx(yc, { present: u || d.open, children: d.modal ? /* @__PURE__ */ E.jsx(e5, { ...f, ref: r }) : /* @__PURE__ */ E.jsx(n5, { ...f, ref: r }) });
  }, "DialogContent")
), e5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fe(function(i, r) {
    const o = Ln(No, i.__scopeDialog), u = x.useRef(null), f = ne(r, o.contentRef, u);
    return x.useEffect(() => {
      const d = u.current;
      if (d) return X4(d);
    }, []), /* @__PURE__ */ E.jsx(
      ZE,
      {
        ...i,
        ref: f,
        trapFocus: o.open,
        disableOutsidePointerEvents: o.open,
        onCloseAutoFocus: Kt(i.onCloseAutoFocus, (d) => {
          d.preventDefault(), o.triggerRef.current?.focus();
        }),
        onPointerDownOutside: Kt(i.onPointerDownOutside, (d) => {
          const h = d.detail.originalEvent, y = h.button === 0 && h.ctrlKey === !0;
          (h.button === 2 || y) && d.preventDefault();
        }),
        onFocusOutside: Kt(
          i.onFocusOutside,
          (d) => d.preventDefault()
        )
      }
    );
  }, "DialogContentModal")
), n5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fe(function(i, r) {
    const o = Ln(No, i.__scopeDialog), u = x.useRef(!1), f = x.useRef(!1);
    return /* @__PURE__ */ E.jsx(
      ZE,
      {
        ...i,
        ref: r,
        trapFocus: !1,
        disableOutsidePointerEvents: !1,
        onCloseAutoFocus: (d) => {
          i.onCloseAutoFocus?.(d), d.defaultPrevented || (u.current || o.triggerRef.current?.focus(), d.preventDefault()), u.current = !1, f.current = !1;
        },
        onInteractOutside: (d) => {
          i.onInteractOutside?.(d), d.defaultPrevented || (u.current = !0, d.detail.originalEvent.type === "pointerdown" && (f.current = !0));
          const h = d.target;
          o.triggerRef.current?.contains(h) && d.preventDefault(), d.detail.originalEvent.type === "focusin" && f.current && d.preventDefault();
        }
      }
    );
  }, "DialogContentNonModal")
), ZE = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fe(function(i, r) {
    const {
      __scopeDialog: o,
      trapFocus: u,
      onOpenAutoFocus: f,
      onCloseAutoFocus: d,
      "aria-describedby": h,
      children: y,
      ...g
    } = i, v = Ln(No, o);
    return Cp(), /* @__PURE__ */ E.jsx(CE, { registry: v.branchRegistry, children: /* @__PURE__ */ E.jsx(
      t4,
      {
        asChild: !0,
        loop: !0,
        trapped: u,
        branches: v.branchNodes,
        onMountAutoFocus: f,
        onUnmountAutoFocus: d,
        children: /* @__PURE__ */ E.jsx(
          JN,
          {
            role: "dialog",
            id: v.contentId,
            "aria-labelledby": v.titlePresent ? v.titleId : void 0,
            "aria-describedby": v.descriptionPresent ? WE(h, v.descriptionId) : h,
            "data-state": Sc(v.open),
            ...g,
            ref: r,
            deferPointerDownOutside: !0,
            onDismiss: () => v.onOpenChange(!1),
            children: y
          }
        )
      }
    ) });
  }, "DialogContentImpl")
), QE = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Fe(function(i, r) {
    const { __scopeDialog: o, ...u } = i, f = Ln("DialogTitle", o), { setTitleCount: d } = f;
    return Tn(() => (d((h) => h + 1), () => d((h) => h - 1)), [d]), /* @__PURE__ */ E.jsx(te.h2, { id: f.titleId, ...u, ref: r });
  }, "DialogTitle")
), JE = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Fe(function(i, r) {
    const { __scopeDialog: o, ...u } = i, f = Ln("DialogDescription", o), { setDescriptionCount: d } = f;
    return Tn(() => (d((h) => h + 1), () => d((h) => h - 1)), [d]), /* @__PURE__ */ E.jsx(te.p, { id: f.descriptionId, ...u, ref: r });
  }, "DialogDescription")
), i5 = "DialogClose", $E = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Fe(function(i, r) {
    const { __scopeDialog: o, ...u } = i, f = Ln(i5, o);
    return /* @__PURE__ */ E.jsx(
      te.button,
      {
        type: "button",
        ...u,
        ref: r,
        onClick: Kt(i.onClick, () => f.onOpenChange(!1))
      }
    );
  }, "DialogClose")
);
function WE(...n) {
  const i = /* @__PURE__ */ new Set();
  for (const r of n)
    if (typeof r == "string")
      for (const o of String(r).trim().split(/\s+/))
        o && i.add(o);
  return i.size > 0 ? Array.from(i).join(" ") : void 0;
}
Fe(WE, "concatAriaDescribedby");
function Sc(n) {
  return n ? "open" : "closed";
}
Fe(Sc, "getState");
var a5 = Object.defineProperty, wi = (n, i) => a5(n, "name", { value: i, configurable: !0 }), r5 = "AlertDialog", [s5, Wj] = /* @__PURE__ */ Ci(r5, [
  qE
]), Di = qE(), o5 = /* @__PURE__ */ wi((n) => {
  const { __scopeAlertDialog: i, ...r } = n, o = Di(i);
  return /* @__PURE__ */ E.jsx(YE, { ...o, ...r, modal: !0 });
}, "AlertDialog");
x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, ...u } = i, f = Di(o);
    return /* @__PURE__ */ E.jsx(Q4, { ...f, ...u, ref: r });
  }, "AlertDialogTrigger")
);
var l5 = /* @__PURE__ */ wi((n) => {
  const { __scopeAlertDialog: i, ...r } = n, o = Di(i);
  return /* @__PURE__ */ E.jsx(KE, { ...o, ...r });
}, "AlertDialogPortal"), u5 = x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, ...u } = i, f = Di(o);
    return /* @__PURE__ */ E.jsx($4, { ...f, ...u, ref: r });
  }, "AlertDialogOverlay")
), c5 = "AlertDialogContent", [f5, d5] = s5(c5), h5 = x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, children: u, ...f } = i, d = Di(o), h = x.useRef(null), y = ne(r, h), g = x.useRef(null);
    return /* @__PURE__ */ E.jsx(f5, { scope: o, cancelRef: g, children: /* @__PURE__ */ E.jsx(
      FE,
      {
        role: "alertdialog",
        ...d,
        ...f,
        ref: y,
        onOpenAutoFocus: Kt(f.onOpenAutoFocus, (v) => {
          v.preventDefault(), g.current?.focus({ preventScroll: !0 });
        }),
        onPointerDownOutside: (v) => v.preventDefault(),
        onInteractOutside: (v) => v.preventDefault(),
        children: u
      }
    ) });
  }, "AlertDialogContent")
), m5 = x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, ...u } = i, f = Di(o);
    return /* @__PURE__ */ E.jsx(QE, { ...f, ...u, ref: r });
  }, "AlertDialogTitle")
), p5 = x.forwardRef(/* @__PURE__ */ wi(function(i, r) {
  const { __scopeAlertDialog: o, ...u } = i, f = Di(o);
  return /* @__PURE__ */ E.jsx(JE, { ...f, ...u, ref: r });
}, "AlertDialogDescription")), g5 = x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, ...u } = i, f = Di(o);
    return /* @__PURE__ */ E.jsx($E, { ...f, ...u, ref: r });
  }, "AlertDialogAction")
), y5 = "AlertDialogCancel", v5 = x.forwardRef(
  /* @__PURE__ */ wi(function(i, r) {
    const { __scopeAlertDialog: o, ...u } = i, { cancelRef: f } = d5(y5, o), d = Di(o), h = ne(r, f);
    return /* @__PURE__ */ E.jsx($E, { ...d, ...u, ref: h });
  }, "AlertDialogCancel")
), b5 = Object.defineProperty, S5 = (n, i) => b5(n, "name", { value: i, configurable: !0 });
function Dp(n) {
  const [i, r] = x.useState(void 0);
  return Tn(() => {
    if (n) {
      r({ width: n.offsetWidth, height: n.offsetHeight });
      let o = 0;
      const u = new ResizeObserver((f) => {
        if (!Array.isArray(f) || !f.length)
          return;
        const d = f[0];
        window.cancelAnimationFrame(o), o = window.requestAnimationFrame(() => {
          let h, y;
          if ("borderBoxSize" in d) {
            const g = d.borderBoxSize, v = Array.isArray(g) ? g[0] : g;
            h = v.inlineSize, y = v.blockSize;
          } else
            h = n.offsetWidth, y = n.offsetHeight;
          r({ width: h, height: y });
        });
      });
      return u.observe(n, { box: "border-box" }), () => {
        window.cancelAnimationFrame(o), u.unobserve(n);
      };
    } else
      r(void 0);
  }, [n]), i;
}
S5(Dp, "useSize");
var x5 = Object.defineProperty, Rp = (n, i) => x5(n, "name", { value: i, configurable: !0 }), Lh = !1;
function t2() {
  const [n, i] = x.useState(Lh);
  return x.useEffect(() => {
    Lh || (Lh = !0, i(!0));
  }, []), n;
}
Rp(t2, "useIsHydrated");
var e2 = Xa[" useSyncExternalStore ".trim().toString()];
function n2() {
  return () => {
  };
}
Rp(n2, "subscribe");
function i2() {
  return e2(
    n2,
    () => !0,
    () => !1
  );
}
Rp(i2, "useIsHydratedModern");
var T5 = typeof e2 == "function" ? i2 : t2, E5 = Object.defineProperty, Ka = (n, i) => E5(n, "name", { value: i, configurable: !0 }), Bh = "rovingFocusGroup.onEntryFocus", A5 = { bubbles: !1, cancelable: !0 }, xc = "RovingFocusGroup", [Tm, a2, C5] = /* @__PURE__ */ Sp(xc), [w5, r2] = /* @__PURE__ */ Ci(
  xc,
  [C5]
), RS = {
  Vertical: "vertical",
  Horizontal: "horizontal"
}, D5 = {
  RTL: "rtl"
}, [R5, M5] = w5(xc), O5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ka(function(i, r) {
    return /* @__PURE__ */ E.jsx(Tm.Provider, { scope: i.__scopeRovingFocusGroup, children: /* @__PURE__ */ E.jsx(Tm.Slot, { scope: i.__scopeRovingFocusGroup, children: /* @__PURE__ */ E.jsx(_5, { ...i, ref: r }) }) });
  }, "RovingFocusGroup")
), _5 = /* @__PURE__ */ x.forwardRef(/* @__PURE__ */ Ka(function(i, r) {
  const {
    __scopeRovingFocusGroup: o,
    orientation: u,
    loop: f = !1,
    dir: d,
    currentTabStopId: h,
    defaultCurrentTabStopId: y,
    onCurrentTabStopIdChange: g,
    onEntryFocus: v,
    preventScrollOnEntryFocus: m = !1,
    ...b
  } = i, T = x.useRef(null), w = ne(r, T), A = vc(d), [C, O] = ps({
    prop: h,
    defaultProp: y ?? null,
    onChange: g,
    caller: xc
  }), [M, z] = x.useState(!1), H = Ia(v), I = a2(o), K = x.useRef(!1), [N, j] = x.useState(0);
  return x.useEffect(() => {
    const Q = T.current;
    if (Q)
      return Q.addEventListener(Bh, H), () => Q.removeEventListener(Bh, H);
  }, [H]), /* @__PURE__ */ E.jsx(
    R5,
    {
      scope: o,
      orientation: u,
      dir: A,
      loop: f,
      currentTabStopId: C,
      onItemFocus: x.useCallback(
        (Q) => O(Q),
        [O]
      ),
      onItemShiftTab: x.useCallback(() => z(!0), []),
      onFocusableItemAdd: x.useCallback(
        () => j((Q) => Q + 1),
        []
      ),
      onFocusableItemRemove: x.useCallback(
        () => j((Q) => Q - 1),
        []
      ),
      children: /* @__PURE__ */ E.jsx(
        te.div,
        {
          tabIndex: M || N === 0 ? -1 : 0,
          "data-orientation": u,
          ...b,
          ref: w,
          style: { outline: "none", ...i.style },
          onMouseDown: Kt(i.onMouseDown, () => {
            K.current = !0;
          }),
          onFocus: Kt(i.onFocus, (Q) => {
            const nt = !K.current;
            if (Q.target === Q.currentTarget && nt && !M) {
              const ot = new CustomEvent(Bh, A5);
              if (Q.currentTarget.dispatchEvent(ot), !ot.defaultPrevented) {
                const it = I().filter((G) => G.focusable), vt = it.find((G) => G.active), At = it.find((G) => G.id === C), U = [vt, At, ...it].filter(
                  Boolean
                ).map((G) => G.ref.current);
                Mp(U, m);
              }
            }
            K.current = !1;
          }),
          onBlur: Kt(i.onBlur, () => z(!1))
        }
      )
    }
  );
}, "RovingFocusGroupImpl")), N5 = "RovingFocusGroupItem", z5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ka(function(i, r) {
    const {
      __scopeRovingFocusGroup: o,
      focusable: u = !0,
      active: f = !1,
      tabStopId: d,
      children: h,
      ...y
    } = i, g = is(), v = d || g, m = M5(N5, o), b = m.currentTabStopId === v, T = a2(o), { onFocusableItemAdd: w, onFocusableItemRemove: A, currentTabStopId: C } = m, O = T5();
    return Tn(() => {
      if (!(!O || !u))
        return w(), () => A();
    }, [O, u, w, A]), x.useEffect(() => {
      if (!(O || !u))
        return w(), () => A();
    }, [O, u, w, A]), /* @__PURE__ */ E.jsx(
      Tm.ItemSlot,
      {
        scope: o,
        id: v,
        focusable: u,
        active: f,
        children: /* @__PURE__ */ E.jsx(
          te.span,
          {
            tabIndex: b ? 0 : -1,
            "data-orientation": m.orientation,
            ...y,
            ref: r,
            onMouseDown: Kt(i.onMouseDown, (M) => {
              u ? m.onItemFocus(v) : M.preventDefault();
            }),
            onFocus: Kt(i.onFocus, () => m.onItemFocus(v)),
            onKeyDown: Kt(i.onKeyDown, (M) => {
              if (M.key === "Tab" && M.shiftKey) {
                m.onItemShiftTab();
                return;
              }
              if (M.target !== M.currentTarget) return;
              const z = o2(M, m.orientation, m.dir);
              if (z !== void 0) {
                if (M.metaKey || M.ctrlKey || M.altKey || M.shiftKey) return;
                M.preventDefault();
                let I = T().filter((K) => K.focusable).map((K) => K.ref.current);
                if (z === "last") I.reverse();
                else if (z === "prev" || z === "next") {
                  z === "prev" && I.reverse();
                  const K = I.indexOf(M.currentTarget);
                  I = m.loop ? l2(I, K + 1) : I.slice(K + 1);
                }
                setTimeout(() => Mp(I));
              }
            }),
            children: typeof h == "function" ? h({ isCurrentTabStop: b, hasTabStop: C != null }) : h
          }
        )
      }
    );
  }, "RovingFocusGroupItem")
), j5 = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function s2(n, i) {
  return i !== D5.RTL ? n : n === "ArrowLeft" ? "ArrowRight" : n === "ArrowRight" ? "ArrowLeft" : n;
}
Ka(s2, "getDirectionAwareKey");
function o2(n, i, r) {
  const o = s2(n.key, r);
  if (!(i === RS.Vertical && ["ArrowLeft", "ArrowRight"].includes(o)) && !(i === RS.Horizontal && ["ArrowUp", "ArrowDown"].includes(o)))
    return j5[o];
}
Ka(o2, "getFocusIntent");
function Mp(n, i = !1) {
  const r = document.activeElement;
  for (const o of n)
    if (o === r || (o.focus({ preventScroll: i }), document.activeElement !== r)) return;
}
Ka(Mp, "focusFirst");
function l2(n, i) {
  return n.map((r, o) => n[(i + o) % n.length]);
}
Ka(l2, "wrapArray");
var V5 = Object.defineProperty, L5 = (n, i) => V5(n, "name", { value: i, configurable: !0 }), B5 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ L5(function(i, r) {
    return /* @__PURE__ */ E.jsx(
      te.label,
      {
        ...i,
        ref: r,
        onMouseDown: (o) => {
          o.target.closest("button, input, select, textarea") || (i.onMouseDown?.(o), !o.defaultPrevented && o.detail > 1 && o.preventDefault());
        }
      }
    );
  }, "Label")
), U5 = Object.defineProperty, k5 = (n, i) => U5(n, "name", { value: i, configurable: !0 });
function tc(n, [i, r]) {
  return Math.min(r, Math.max(i, n));
}
k5(tc, "clamp");
var H5 = Object.defineProperty, u2 = (n, i) => H5(n, "name", { value: i, configurable: !0 }), Op = {
  Horizontal: "horizontal",
  Vertical: "vertical"
}, MS = Op.Horizontal, P5 = Object.values(Op), G5 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ u2(function(i, r) {
    const { decorative: o, orientation: u = MS, ...f } = i, d = c2(u) ? u : MS, h = d === Op.Vertical ? d : void 0, y = o ? { role: "none" } : { "aria-orientation": h, role: "separator" };
    return /* @__PURE__ */ E.jsx(
      te.div,
      {
        "data-orientation": d,
        ...y,
        ...f,
        ref: r
      }
    );
  }, "Separator")
);
function c2(n) {
  return P5.includes(n);
}
u2(c2, "isValidOrientation");
var q5 = Object.defineProperty, Vt = (n, i) => q5(n, "name", { value: i, configurable: !0 }), OS = {
  Horizontal: "horizontal"
}, Y5 = {
  LTR: "ltr"
}, f2 = ["PageUp", "PageDown"], d2 = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"], h2 = {
  "from-left": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-right": ["Home", "PageDown", "ArrowDown", "ArrowRight"],
  "from-bottom": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
  "from-top": ["Home", "PageDown", "ArrowUp", "ArrowLeft"]
}, Lo = "Slider", [Em, I5, X5] = /* @__PURE__ */ Sp(Lo), [_p, t6] = /* @__PURE__ */ Ci(Lo, [
  X5
]), [K5, gs] = _p(Lo), F5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Vt(function(i, r) {
    const {
      name: o,
      min: u = 0,
      max: f = 100,
      step: d = 1,
      orientation: h = OS.Horizontal,
      disabled: y = !1,
      minStepsBetweenThumbs: g = 0,
      preserveThumbOrder: v = !1,
      defaultValue: m = [u],
      value: b,
      onValueChange: T = /* @__PURE__ */ Vt(() => {
      }, "onValueChange"),
      onValueCommit: w = /* @__PURE__ */ Vt(() => {
      }, "onValueCommit"),
      inverted: A = !1,
      form: C,
      ...O
    } = i, M = x.useRef(/* @__PURE__ */ new Set()), z = x.useRef(0), H = x.useRef(!1), [I, K] = x.useState(null), j = h === OS.Horizontal ? Z5 : Q5, [Q, nt] = x.useState(null), ot = ne(r, nt), [it = [], vt] = ps({
      prop: b,
      defaultProp: m,
      onChange: /* @__PURE__ */ Vt((k) => {
        [...M.current][z.current]?.focus({
          preventScroll: !0,
          focusVisible: H.current
        }), H.current = !1, T(k);
      }, "onChange")
    }), At = x.useRef(it), at = x.useRef(it);
    x.useEffect(() => {
      const k = C ? Q?.ownerDocument.getElementById(C) : Q?.closest("form");
      if (k instanceof HTMLFormElement) {
        const tt = /* @__PURE__ */ Vt(() => vt(at.current), "reset");
        return k.addEventListener("reset", tt), () => k.removeEventListener("reset", tt);
      }
    }, [Q, C, vt]);
    function U(k) {
      const tt = x2(it, k);
      Z(k, tt);
    }
    Vt(U, "handleSlideStart");
    function G(k) {
      Z(k, z.current);
    }
    Vt(G, "handleSlideMove");
    function F() {
      String(it) !== String(At.current) && w(it);
    }
    Vt(F, "handleSlideEnd");
    function Z(k, tt, { commit: ut } = { commit: !1 }) {
      const yt = zp(d), D = To(Math.round((k - u) / d) * d + u, yt), q = tc(D, [u, f]), W = g * d;
      function et(lt) {
        const Tt = v ? tc(q, [
          lt[tt - 1] === void 0 ? u : lt[tt - 1] + W,
          lt[tt + 1] === void 0 ? f : lt[tt + 1] - W
        ]) : q, rt = b2(lt, Tt, tt);
        return A2(rt, W) ? {
          nextValues: rt,
          changedIndex: v ? tt : rt.indexOf(Tt),
          hasChanged: String(rt) !== String(lt)
        } : null;
      }
      Vt(et, "getNextValues");
      const ct = et(it);
      ct?.hasChanged && K(ct.nextValues), vt((lt = []) => {
        const Tt = et(lt);
        return Tt ? (z.current = Tt.changedIndex, Tt.hasChanged && ut && w(Tt.nextValues), Tt.hasChanged ? Tt.nextValues : lt) : lt;
      });
    }
    return Vt(Z, "updateValues"), /* @__PURE__ */ E.jsx(
      K5,
      {
        scope: i.__scopeSlider,
        name: o,
        disabled: y,
        min: u,
        max: f,
        valueIndexToChangeRef: z,
        thumbs: M.current,
        values: it,
        orientation: h,
        form: C,
        userRequestedValues: I,
        children: /* @__PURE__ */ E.jsx(Em.Provider, { scope: i.__scopeSlider, children: /* @__PURE__ */ E.jsx(Em.Slot, { scope: i.__scopeSlider, children: /* @__PURE__ */ E.jsx(
          j,
          {
            "aria-disabled": y,
            "data-disabled": y ? "" : void 0,
            ...O,
            ref: ot,
            onPointerDown: Kt(O.onPointerDown, () => {
              y || (At.current = it, H.current = !1);
            }),
            min: u,
            max: f,
            inverted: A,
            onSlideStart: y ? void 0 : U,
            onSlideMove: y ? void 0 : G,
            onSlideEnd: y ? void 0 : F,
            onHomeKeyDown: () => {
              y || (H.current = !0, Z(u, 0, { commit: !0 }));
            },
            onEndKeyDown: () => {
              y || (H.current = !0, Z(f, it.length - 1, { commit: !0 }));
            },
            onStepKeyDown: ({ event: k, direction: tt }) => {
              if (!y) {
                H.current = !0;
                const D = f2.includes(k.key) || k.shiftKey && d2.includes(k.key) ? 10 : 1, q = z.current, W = it[q], et = C2(W, {
                  min: u,
                  step: d,
                  direction: tt,
                  multiplier: D
                });
                Z(et, q, { commit: !0 });
              }
            }
          }
        ) }) })
      }
    );
  }, "Slider")
), [m2, p2] = _p(Lo, {
  startEdge: "left",
  endEdge: "right",
  size: "width",
  direction: 1
}), Z5 = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Vt(function(i, r) {
    const {
      min: o,
      max: u,
      dir: f,
      inverted: d,
      onSlideStart: h,
      onSlideMove: y,
      onSlideEnd: g,
      onStepKeyDown: v,
      ...m
    } = i, [b, T] = x.useState(null), w = ne(r, T), A = x.useRef(void 0), C = vc(f), O = C === Y5.LTR, M = O && !d || !O && d;
    function z(H) {
      const I = A.current || b.getBoundingClientRect(), K = [0, I.width], j = Tc(K, M ? [o, u] : [u, o]);
      return A.current = I, j(H - I.left);
    }
    return Vt(z, "getValueFromPointer"), /* @__PURE__ */ E.jsx(
      m2,
      {
        scope: i.__scopeSlider,
        startEdge: M ? "left" : "right",
        endEdge: M ? "right" : "left",
        direction: M ? 1 : -1,
        size: "width",
        children: /* @__PURE__ */ E.jsx(
          g2,
          {
            dir: C,
            "data-orientation": "horizontal",
            ...m,
            ref: w,
            style: {
              ...m.style,
              "--radix-slider-thumb-transform": "translateX(-50%)"
            },
            onSlideStart: (H) => {
              const I = z(H.clientX);
              h?.(I);
            },
            onSlideMove: (H) => {
              const I = z(H.clientX);
              y?.(I);
            },
            onSlideEnd: () => {
              A.current = void 0, g?.();
            },
            onStepKeyDown: (H) => {
              const K = h2[M ? "from-left" : "from-right"].includes(H.key);
              v?.({ event: H, direction: K ? -1 : 1 });
            }
          }
        )
      }
    );
  }, "SliderHorizontal")
), Q5 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Vt(function(i, r) {
    const {
      min: o,
      max: u,
      inverted: f,
      onSlideStart: d,
      onSlideMove: h,
      onSlideEnd: y,
      onStepKeyDown: g,
      ...v
    } = i, m = x.useRef(null), b = ne(r, m), T = x.useRef(void 0), w = !f;
    function A(C) {
      const O = T.current || m.current.getBoundingClientRect(), M = [0, O.height], H = Tc(M, w ? [u, o] : [o, u]);
      return T.current = O, H(C - O.top);
    }
    return Vt(A, "getValueFromPointer"), /* @__PURE__ */ E.jsx(
      m2,
      {
        scope: i.__scopeSlider,
        startEdge: w ? "bottom" : "top",
        endEdge: w ? "top" : "bottom",
        size: "height",
        direction: w ? 1 : -1,
        children: /* @__PURE__ */ E.jsx(
          g2,
          {
            "data-orientation": "vertical",
            ...v,
            ref: b,
            style: {
              ...v.style,
              "--radix-slider-thumb-transform": "translateY(50%)"
            },
            onSlideStart: (C) => {
              const O = A(C.clientY);
              d?.(O);
            },
            onSlideMove: (C) => {
              const O = A(C.clientY);
              h?.(O);
            },
            onSlideEnd: () => {
              T.current = void 0, y?.();
            },
            onStepKeyDown: (C) => {
              const M = h2[w ? "from-bottom" : "from-top"].includes(C.key);
              g?.({ event: C, direction: M ? -1 : 1 });
            }
          }
        )
      }
    );
  }, "SliderVertical")
), g2 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Vt(function(i, r) {
    const {
      __scopeSlider: o,
      onSlideStart: u,
      onSlideMove: f,
      onSlideEnd: d,
      onHomeKeyDown: h,
      onEndKeyDown: y,
      onStepKeyDown: g,
      ...v
    } = i, m = gs(Lo, o);
    return /* @__PURE__ */ E.jsx(
      te.span,
      {
        ...v,
        ref: r,
        onKeyDown: Kt(i.onKeyDown, (b) => {
          b.key === "Home" ? (h(b), b.preventDefault()) : b.key === "End" ? (y(b), b.preventDefault()) : f2.concat(d2).includes(b.key) && (g(b), b.preventDefault());
        }),
        onPointerDown: Kt(i.onPointerDown, (b) => {
          const T = b.target;
          T.setPointerCapture(b.pointerId), b.preventDefault(), m.thumbs.has(T) ? T.focus({ preventScroll: !0, focusVisible: !1 }) : u(b);
        }),
        onPointerMove: Kt(i.onPointerMove, (b) => {
          b.target.hasPointerCapture(b.pointerId) && f(b);
        }),
        onPointerUp: Kt(i.onPointerUp, (b) => {
          const T = b.target;
          T.hasPointerCapture(b.pointerId) && (T.releasePointerCapture(b.pointerId), d(b));
        })
      }
    );
  }, "SliderImpl")
), J5 = "SliderTrack", $5 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Vt(function(i, r) {
    const { __scopeSlider: o, ...u } = i, f = gs(J5, o);
    return /* @__PURE__ */ E.jsx(
      te.span,
      {
        "data-disabled": f.disabled ? "" : void 0,
        "data-orientation": f.orientation,
        ...u,
        ref: r
      }
    );
  }, "SliderTrack")
), _S = "SliderRange", W5 = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Vt(function(i, r) {
    const { __scopeSlider: o, ...u } = i, f = gs(_S, o), d = p2(_S, o), h = x.useRef(null), y = ne(r, h), g = f.values.length, v = f.values.map(
      (T) => Np(T, f.min, f.max)
    ), m = g > 1 ? Math.min(...v) : 0, b = 100 - Math.max(...v);
    return /* @__PURE__ */ E.jsx(
      te.span,
      {
        "data-orientation": f.orientation,
        "data-disabled": f.disabled ? "" : void 0,
        ...u,
        ref: y,
        style: {
          ...i.style,
          [d.startEdge]: m + "%",
          [d.endEdge]: b + "%"
        }
      }
    );
  }, "SliderRange")
), tz = "SliderThumb", [ez, y2] = _p(tz), nz = "SliderThumbProvider";
function v2(n) {
  const {
    __scopeSlider: i,
    name: r,
    children: o,
    // @ts-expect-error internal render prop
    internal_do_not_use_render: u
  } = n, f = gs(nz, i), d = I5(i), [h, y] = x.useState(null), g = x.useMemo(
    () => h ? d().findIndex((C) => C.ref.current === h) : -1,
    [d, h]
  ), v = Dp(h), m = h ? !!f.form || !!h.closest("form") : !0, b = f.values[g], T = r ?? (f.name ? f.name + (f.values.length > 1 ? "[]" : "") : void 0), w = b === void 0 ? 0 : Np(b, f.min, f.max);
  x.useEffect(() => {
    if (h)
      return f.thumbs.add(h), () => {
        f.thumbs.delete(h);
      };
  }, [h, f.thumbs]);
  const A = {
    value: b,
    name: T,
    form: f.form,
    isFormControl: m,
    index: g,
    thumb: h,
    onThumbChange: y,
    percent: w,
    size: v
  };
  return /* @__PURE__ */ E.jsx(ez, { scope: i, ...A, children: w2(u) ? u(A) : o });
}
Vt(v2, "SliderThumbProvider");
var Uh = "SliderThumbTrigger", iz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Vt(function(i, r) {
    const { __scopeSlider: o, ...u } = i, f = gs(Uh, o), d = p2(Uh, o), { index: h, value: y, percent: g, size: v, onThumbChange: m } = y2(
      Uh,
      o
    ), b = ne(r, m), T = S2(h, f.values.length), w = v?.[d.size], A = w ? T2(w, g, d.direction) : 0;
    return /* @__PURE__ */ E.jsx(
      "span",
      {
        style: {
          transform: "var(--radix-slider-thumb-transform)",
          position: "absolute",
          [d.startEdge]: `calc(${g}% + ${A}px)`
        },
        children: /* @__PURE__ */ E.jsx(Em.ItemSlot, { scope: o, children: /* @__PURE__ */ E.jsx(
          te.span,
          {
            role: "slider",
            "aria-label": i["aria-label"] || T,
            "aria-valuemin": f.min,
            "aria-valuenow": y,
            "aria-valuemax": f.max,
            "aria-orientation": f.orientation,
            "data-orientation": f.orientation,
            "data-disabled": f.disabled ? "" : void 0,
            tabIndex: f.disabled ? void 0 : 0,
            ...u,
            ref: b,
            style: y === void 0 ? { display: "none" } : i.style,
            onFocus: Kt(i.onFocus, () => {
              f.valueIndexToChangeRef.current = h;
            })
          }
        ) })
      }
    );
  }, "SliderThumbTrigger")
), az = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ Vt(function(i, r) {
    const { __scopeSlider: o, name: u, ...f } = i;
    return /* @__PURE__ */ E.jsx(
      v2,
      {
        __scopeSlider: o,
        name: u,
        internal_do_not_use_render: ({ index: d, isFormControl: h }) => /* @__PURE__ */ E.jsxs(E.Fragment, { children: [
          /* @__PURE__ */ E.jsx(
            iz,
            {
              ...f,
              ref: r,
              __scopeSlider: o
            }
          ),
          h ? /* @__PURE__ */ E.jsx(
            rz,
            {
              __scopeSlider: o
            },
            d
          ) : null
        ] })
      }
    );
  }, "SliderThumb")
), NS = "SliderBubbleInput", rz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Vt(function({ __scopeSlider: i, onInput: r, ...o }, u) {
    const { index: f, value: d, name: h, form: y } = y2(NS, i), { userRequestedValues: g } = gs(NS, i), v = x.useRef(null), m = ne(v, u), b = x.useRef(!1), T = x.useRef(d), w = x.useRef(g), A = x.useRef(g);
    return x.useEffect(() => {
      const C = v.current;
      if (!C)
        return;
      const O = window.HTMLInputElement.prototype, z = Object.getOwnPropertyDescriptor(O, "value").set, H = T.current, I = H !== d;
      T.current = d;
      const K = g !== A.current;
      if (A.current = g, I && z) {
        const N = g !== w.current;
        w.current = g;
        const j = g?.[f], Q = N && (K && j !== H || j === d);
        b.current = !Q;
        const nt = new Event("input", { bubbles: !0 });
        z.call(C, d), C.dispatchEvent(nt), b.current = !1;
      }
    }, [f, d, g]), /* @__PURE__ */ E.jsx(
      te.input,
      {
        style: { display: "none" },
        name: h,
        form: y,
        ...o,
        ref: m,
        defaultValue: d,
        onInput: Kt(r, (C) => {
          b.current && C.stopPropagation();
        })
      }
    );
  }, "SliderBubbleInput")
);
function b2(n = [], i, r) {
  const o = [...n];
  return o[r] = i, o.sort((u, f) => u - f);
}
Vt(b2, "getNextSortedValues");
function Np(n, i, r) {
  const f = 100 / (r - i) * (n - i);
  return tc(f, [0, 100]);
}
Vt(Np, "convertValueToPercentage");
function S2(n, i) {
  return i > 2 ? `Value ${n + 1} of ${i}` : i === 2 ? ["Minimum", "Maximum"][n] : void 0;
}
Vt(S2, "getLabel");
function x2(n, i) {
  if (n.length === 1) return 0;
  const r = n.map((u) => Math.abs(u - i)), o = Math.min(...r);
  return r.indexOf(o);
}
Vt(x2, "getClosestValueIndex");
function T2(n, i, r) {
  const o = n / 2, f = Tc([0, 50], [0, o]);
  return (o - f(i) * r) * r;
}
Vt(T2, "getThumbInBoundsOffset");
function E2(n) {
  return n.slice(0, -1).map((i, r) => n[r + 1] - i);
}
Vt(E2, "getStepsBetweenValues");
function A2(n, i) {
  if (i > 0) {
    const r = E2(n);
    return Math.min(...r) >= i;
  }
  return !0;
}
Vt(A2, "hasMinStepsBetweenValues");
function Tc(n, i) {
  return (r) => {
    if (n[0] === n[1] || i[0] === i[1]) return i[0];
    const o = (i[1] - i[0]) / (n[1] - n[0]);
    return i[0] + o * (r - n[0]);
  };
}
Vt(Tc, "linearScale");
function zp(n) {
  if (!Number.isFinite(n)) return 0;
  const i = n.toString();
  if (i.includes("e")) {
    const [o, u] = i.split("e"), f = o.split(".")[1] || "", d = Number(u);
    return Math.max(0, f.length - d);
  }
  const r = i.split(".")[1];
  return r ? r.length : 0;
}
Vt(zp, "getDecimalCount");
function To(n, i) {
  const r = Math.pow(10, i);
  return Math.round(n * r) / r;
}
Vt(To, "roundValue");
function C2(n, {
  min: i,
  step: r,
  direction: o,
  multiplier: u
}) {
  const f = zp(r), d = (n - i) / r, h = Math.round(d), y = To(h * r + i, f) === To(n, f);
  let g;
  return y ? g = h + u * o : o > 0 ? g = Math.ceil(d) : g = Math.floor(d), To(g * r + i, f);
}
Vt(C2, "getNextStepValue");
function w2(n) {
  return typeof n == "function";
}
Vt(w2, "isFunction");
var sz = Object.defineProperty, oa = (n, i) => sz(n, "name", { value: i, configurable: !0 }), jp = "Switch", [oz, e6] = /* @__PURE__ */ Ci(jp), [lz, Vp] = oz(jp);
function D2(n) {
  const {
    __scopeSwitch: i,
    checked: r,
    children: o,
    defaultChecked: u,
    disabled: f,
    form: d,
    name: h,
    onCheckedChange: y,
    required: g,
    value: v = "on",
    // @ts-expect-error
    internal_do_not_use_render: m
  } = n, [b, T] = ps({
    prop: r,
    defaultProp: u ?? !1,
    onChange: y,
    caller: jp
  }), [w, A] = x.useState(null), [C, O] = x.useState(null), [M, z] = x.useState(null), H = w ? !!d || !!w.closest("form") : (
    // We set this to true by default so that events bubble to forms without JS (SSR)
    !0
  ), I = {
    checked: b,
    setChecked: T,
    disabled: f,
    control: w,
    setControl: A,
    name: h,
    form: d,
    value: v,
    userClick: M,
    onUserClick: z,
    required: g,
    defaultChecked: u,
    isFormControl: H,
    bubbleInput: C,
    setBubbleInput: O
  };
  return /* @__PURE__ */ E.jsx(lz, { scope: i, ...I, children: R2(m) ? m(I) : o });
}
oa(D2, "SwitchProvider");
var uz = "SwitchTrigger", cz = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ oa(function({ __scopeSwitch: i, onClick: r, ...o }, u) {
    const {
      control: f,
      form: d,
      value: h,
      disabled: y,
      checked: g,
      required: v,
      setControl: m,
      setChecked: b,
      onUserClick: T,
      isFormControl: w,
      bubbleInput: A
    } = Vp(uz, i), C = ne(u, m), O = x.useRef(g);
    return x.useEffect(() => {
      const M = d ? f?.ownerDocument.getElementById(d) : f?.form;
      if (M instanceof HTMLFormElement) {
        const z = /* @__PURE__ */ oa(() => b(O.current), "reset");
        return M.addEventListener("reset", z), () => M.removeEventListener("reset", z);
      }
    }, [f, d, b]), /* @__PURE__ */ E.jsx(
      te.button,
      {
        type: "button",
        role: "switch",
        "aria-checked": g,
        "aria-required": v,
        "data-state": Lp(g),
        "data-disabled": y ? "" : void 0,
        disabled: y,
        value: h,
        ...o,
        ref: C,
        onClick: Kt(r, (M) => {
          const z = M.isPropagationStopped();
          T({ requestedChecked: !g, hasConsumerStoppedPropagation: z }), b((H) => !H), A && w && (z || M.stopPropagation());
        })
      }
    );
  }, "SwitchTrigger")
), fz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ oa(function(i, r) {
    const {
      __scopeSwitch: o,
      name: u,
      checked: f,
      defaultChecked: d,
      required: h,
      disabled: y,
      value: g,
      onCheckedChange: v,
      form: m,
      ...b
    } = i;
    return /* @__PURE__ */ E.jsx(
      D2,
      {
        __scopeSwitch: o,
        checked: f,
        defaultChecked: d,
        disabled: y,
        required: h,
        onCheckedChange: v,
        name: u,
        form: m,
        value: g,
        internal_do_not_use_render: ({ isFormControl: T }) => /* @__PURE__ */ E.jsxs(E.Fragment, { children: [
          /* @__PURE__ */ E.jsx(
            cz,
            {
              ...b,
              ref: r,
              __scopeSwitch: o
            }
          ),
          T && /* @__PURE__ */ E.jsx(
            pz,
            {
              __scopeSwitch: o
            }
          )
        ] })
      }
    );
  }, "Switch")
), dz = "SwitchThumb", hz = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ oa(function(i, r) {
    const { __scopeSwitch: o, ...u } = i, f = Vp(dz, o);
    return /* @__PURE__ */ E.jsx(
      te.span,
      {
        "data-state": Lp(f.checked),
        "data-disabled": f.disabled ? "" : void 0,
        ...u,
        ref: r
      }
    );
  }, "SwitchThumb")
), mz = "SwitchBubbleInput", pz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ oa(function({ __scopeSwitch: i, onClick: r, ...o }, u) {
    const {
      control: f,
      userClick: d,
      checked: h,
      defaultChecked: y,
      required: g,
      disabled: v,
      name: m,
      value: b,
      form: T,
      bubbleInput: w,
      setBubbleInput: A
    } = Vp(mz, i), C = ne(u, A), O = Dp(f), M = x.useRef(!1), z = x.useRef(h), H = x.useRef(d), I = x.useRef(null);
    x.useEffect(() => {
      const N = w;
      if (!N) return;
      const j = window.HTMLInputElement.prototype, nt = Object.getOwnPropertyDescriptor(
        j,
        "checked"
      ).set;
      if (!nt)
        return;
      const ot = z.current !== h;
      z.current = h;
      const it = d !== null && d !== H.current;
      if (H.current = d, it)
        I.current = ot ? null : d, ot && nt.call(N, h), N.dispatchEvent(
          new Event("click", { bubbles: !d.hasConsumerStoppedPropagation })
        );
      else if (ot) {
        const vt = I.current;
        I.current = null;
        const At = vt?.requestedChecked === h;
        M.current = !0, nt.call(N, h), N.dispatchEvent(
          new Event("click", {
            bubbles: !(At && vt.hasConsumerStoppedPropagation)
          })
        ), M.current = !1;
      }
    }, [w, h, d]);
    const K = x.useRef(h);
    return /* @__PURE__ */ E.jsx(
      te.input,
      {
        type: "checkbox",
        "aria-hidden": !0,
        defaultChecked: y ?? K.current,
        required: g,
        disabled: v,
        name: m,
        value: b,
        form: T,
        ...o,
        tabIndex: -1,
        ref: C,
        onClick: Kt(r, (N) => {
          M.current && N.stopPropagation();
        }),
        style: {
          ...o.style,
          ...O,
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
function R2(n) {
  return typeof n == "function";
}
oa(R2, "isFunction");
function Lp(n) {
  return n ? "checked" : "unchecked";
}
oa(Lp, "getState");
var gz = Object.defineProperty, ys = (n, i) => gz(n, "name", { value: i, configurable: !0 }), M2 = {
  Automatic: "automatic",
  Manual: "manual"
}, Bp = "Tabs", [yz, n6] = /* @__PURE__ */ Ci(Bp, [
  r2
]), O2 = r2(), [vz, Up] = yz(Bp), bz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ys(function(i, r) {
    const {
      __scopeTabs: o,
      value: u,
      onValueChange: f,
      defaultValue: d,
      orientation: h = "horizontal",
      dir: y,
      activationMode: g = M2.Automatic,
      ...v
    } = i, m = vc(y), [b, T] = ps({
      prop: u,
      onChange: f,
      defaultProp: d ?? "",
      caller: Bp
    });
    return /* @__PURE__ */ E.jsx(
      vz,
      {
        scope: o,
        baseId: is(),
        value: b,
        onValueChange: T,
        orientation: h,
        dir: m,
        activationMode: g,
        children: /* @__PURE__ */ E.jsx(
          te.div,
          {
            dir: m,
            "data-orientation": h,
            ...v,
            ref: r
          }
        )
      }
    );
  }, "Tabs")
), Sz = "TabsList", xz = /* @__PURE__ */ x.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ ys(function(i, r) {
    const { __scopeTabs: o, loop: u = !0, ...f } = i, d = Up(Sz, o), h = O2(o);
    return /* @__PURE__ */ E.jsx(
      O5,
      {
        asChild: !0,
        ...h,
        orientation: d.orientation,
        dir: d.dir,
        loop: u,
        children: /* @__PURE__ */ E.jsx(
          te.div,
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
), Tz = "TabsTrigger", Ez = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ ys(function(i, r) {
    const { __scopeTabs: o, value: u, disabled: f = !1, ...d } = i, h = Up(Tz, o), y = O2(o), g = kp(h.baseId, u), v = Hp(h.baseId, u), m = u === h.value;
    return /* @__PURE__ */ E.jsx(
      z5,
      {
        asChild: !0,
        ...y,
        focusable: !f,
        active: m,
        children: /* @__PURE__ */ E.jsx(
          te.button,
          {
            type: "button",
            role: "tab",
            "aria-selected": m,
            "aria-controls": v,
            "data-state": m ? "active" : "inactive",
            "data-disabled": f ? "" : void 0,
            disabled: f,
            id: g,
            ...d,
            ref: r,
            onMouseDown: Kt(i.onMouseDown, (b) => {
              !f && b.button === 0 && b.ctrlKey === !1 ? (b.currentTarget.focus(), h.onValueChange(u)) : b.preventDefault();
            }),
            onKeyDown: Kt(i.onKeyDown, (b) => {
              f || b.target !== b.currentTarget || [" ", "Enter"].includes(b.key) && h.onValueChange(u);
            }),
            onFocus: Kt(i.onFocus, () => {
              const b = h.activationMode !== M2.Manual;
              !m && !f && b && h.onValueChange(u);
            })
          }
        )
      }
    );
  }, "TabsTrigger")
), Az = "TabsContent", Cz = /* @__PURE__ */ x.forwardRef(
  /* @__PURE__ */ ys(function(i, r) {
    const { __scopeTabs: o, value: u, forceMount: f, children: d, ...h } = i, y = Up(Az, o), g = kp(y.baseId, u), v = Hp(y.baseId, u), m = u === y.value, b = x.useRef(m);
    return x.useEffect(() => {
      const T = requestAnimationFrame(() => b.current = !1);
      return () => cancelAnimationFrame(T);
    }, []), /* @__PURE__ */ E.jsx(yc, { present: f || m, children: ({ present: T }) => /* @__PURE__ */ E.jsx(
      te.div,
      {
        "data-state": m ? "active" : "inactive",
        "data-orientation": y.orientation,
        role: "tabpanel",
        "aria-labelledby": g,
        hidden: !T,
        id: v,
        tabIndex: 0,
        ...h,
        ref: r,
        style: {
          ...i.style,
          animationDuration: b.current ? "0s" : void 0
        },
        children: T && d
      }
    ) });
  }, "TabsContent")
);
function kp(n, i) {
  return `${n}-trigger-${i}`;
}
ys(kp, "makeTriggerId");
function Hp(n, i) {
  return `${n}-content-${i}`;
}
ys(Hp, "makeContentId");
function _2(n) {
  var i, r, o = "";
  if (typeof n == "string" || typeof n == "number") o += n;
  else if (typeof n == "object") if (Array.isArray(n)) {
    var u = n.length;
    for (i = 0; i < u; i++) n[i] && (r = _2(n[i])) && (o && (o += " "), o += r);
  } else for (r in n) n[r] && (o && (o += " "), o += r);
  return o;
}
function N2() {
  for (var n, i, r = 0, o = "", u = arguments.length; r < u; r++) (n = arguments[r]) && (i = _2(n)) && (o && (o += " "), o += i);
  return o;
}
const zS = (n) => typeof n == "boolean" ? `${n}` : n === 0 ? "0" : n, jS = N2, Pp = (n, i) => (r) => {
  var o;
  if (i?.variants == null) return jS(n, r?.class, r?.className);
  const { variants: u, defaultVariants: f } = i, d = Object.keys(u).map((g) => {
    const v = r?.[g], m = f?.[g];
    if (v === null) return null;
    const b = zS(v) || zS(m);
    return u[g][b];
  }), h = r && Object.entries(r).reduce((g, v) => {
    let [m, b] = v;
    return b === void 0 || (g[m] = b), g;
  }, {}), y = i == null || (o = i.compoundVariants) === null || o === void 0 ? void 0 : o.reduce((g, v) => {
    let { class: m, className: b, ...T } = v;
    return Object.entries(T).every((w) => {
      let [A, C] = w;
      return Array.isArray(C) ? C.includes({
        ...f,
        ...h
      }[A]) : {
        ...f,
        ...h
      }[A] === C;
    }) ? [
      ...g,
      m,
      b
    ] : g;
  }, []);
  return jS(n, d, y, r?.class, r?.className);
}, wz = (n, i) => {
  const r = new Array(n.length + i.length);
  for (let o = 0; o < n.length; o++)
    r[o] = n[o];
  for (let o = 0; o < i.length; o++)
    r[n.length + o] = i[o];
  return r;
}, Dz = (n, i) => ({
  classGroupId: n,
  validator: i
}), z2 = (n = /* @__PURE__ */ new Map(), i = null, r) => ({
  nextPart: n,
  validators: i,
  classGroupId: r
}), ec = "-", VS = [], Rz = "arbitrary..", Mz = (n) => {
  const i = _z(n), {
    conflictingClassGroups: r,
    conflictingClassGroupModifiers: o
  } = n;
  return {
    getClassGroupId: (d) => {
      if (d.startsWith("[") && d.endsWith("]"))
        return Oz(d);
      const h = d.split(ec), y = h[0] === "" && h.length > 1 ? 1 : 0;
      return j2(h, y, i);
    },
    getConflictingClassGroupIds: (d, h) => {
      if (h) {
        const y = o[d], g = r[d];
        return y ? g ? wz(g, y) : y : g || VS;
      }
      return r[d] || VS;
    }
  };
}, j2 = (n, i, r) => {
  if (n.length - i === 0)
    return r.classGroupId;
  const u = n[i], f = r.nextPart.get(u);
  if (f) {
    const g = j2(n, i + 1, f);
    if (g) return g;
  }
  const d = r.validators;
  if (d === null)
    return;
  const h = i === 0 ? n.join(ec) : n.slice(i).join(ec), y = d.length;
  for (let g = 0; g < y; g++) {
    const v = d[g];
    if (v.validator(h))
      return v.classGroupId;
  }
}, Oz = (n) => n.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const i = n.slice(1, -1), r = i.indexOf(":"), o = i.slice(0, r);
  return o ? Rz + o : void 0;
})(), _z = (n) => {
  const {
    theme: i,
    classGroups: r
  } = n;
  return Nz(r, i);
}, Nz = (n, i) => {
  const r = z2();
  for (const o in n) {
    const u = n[o];
    Gp(u, r, o, i);
  }
  return r;
}, Gp = (n, i, r, o) => {
  const u = n.length;
  for (let f = 0; f < u; f++) {
    const d = n[f];
    zz(d, i, r, o);
  }
}, zz = (n, i, r, o) => {
  if (typeof n == "string") {
    jz(n, i, r);
    return;
  }
  if (typeof n == "function") {
    Vz(n, i, r, o);
    return;
  }
  Lz(n, i, r, o);
}, jz = (n, i, r) => {
  const o = n === "" ? i : V2(i, n);
  o.classGroupId = r;
}, Vz = (n, i, r, o) => {
  if (Bz(n)) {
    Gp(n(o), i, r, o);
    return;
  }
  i.validators === null && (i.validators = []), i.validators.push(Dz(r, n));
}, Lz = (n, i, r, o) => {
  const u = Object.entries(n), f = u.length;
  for (let d = 0; d < f; d++) {
    const [h, y] = u[d];
    Gp(y, V2(i, h), r, o);
  }
}, V2 = (n, i) => {
  let r = n;
  const o = i.split(ec), u = o.length;
  for (let f = 0; f < u; f++) {
    const d = o[f];
    let h = r.nextPart.get(d);
    h || (h = z2(), r.nextPart.set(d, h)), r = h;
  }
  return r;
}, Bz = (n) => "isThemeGetter" in n && n.isThemeGetter === !0, Uz = (n) => {
  if (n < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let i = 0, r = /* @__PURE__ */ Object.create(null), o = /* @__PURE__ */ Object.create(null);
  const u = (f, d) => {
    r[f] = d, i++, i > n && (i = 0, o = r, r = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(f) {
      let d = r[f];
      if (d !== void 0)
        return d;
      if ((d = o[f]) !== void 0)
        return u(f, d), d;
    },
    set(f, d) {
      f in r ? r[f] = d : u(f, d);
    }
  };
}, Am = "!", LS = ":", kz = [], BS = (n, i, r, o, u) => ({
  modifiers: n,
  hasImportantModifier: i,
  baseClassName: r,
  maybePostfixModifierPosition: o,
  isExternal: u
}), Hz = (n) => {
  const {
    prefix: i,
    experimentalParseClassName: r
  } = n;
  let o = (u) => {
    const f = [];
    let d = 0, h = 0, y = 0, g;
    const v = u.length;
    for (let A = 0; A < v; A++) {
      const C = u[A];
      if (d === 0 && h === 0) {
        if (C === LS) {
          f.push(u.slice(y, A)), y = A + 1;
          continue;
        }
        if (C === "/") {
          g = A;
          continue;
        }
      }
      C === "[" ? d++ : C === "]" ? d-- : C === "(" ? h++ : C === ")" && h--;
    }
    const m = f.length === 0 ? u : u.slice(y);
    let b = m, T = !1;
    m.endsWith(Am) ? (b = m.slice(0, -1), T = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      m.startsWith(Am) && (b = m.slice(1), T = !0)
    );
    const w = g && g > y ? g - y : void 0;
    return BS(f, T, b, w);
  };
  if (i) {
    const u = i + LS, f = o;
    o = (d) => d.startsWith(u) ? f(d.slice(u.length)) : BS(kz, !1, d, void 0, !0);
  }
  if (r) {
    const u = o;
    o = (f) => r({
      className: f,
      parseClassName: u
    });
  }
  return o;
}, Pz = (n) => {
  const i = /* @__PURE__ */ new Map();
  return n.orderSensitiveModifiers.forEach((r, o) => {
    i.set(r, 1e6 + o);
  }), (r) => {
    const o = [];
    let u = [];
    for (let f = 0; f < r.length; f++) {
      const d = r[f], h = d[0] === "[", y = i.has(d);
      h || y ? (u.length > 0 && (u.sort(), o.push(...u), u = []), o.push(d)) : u.push(d);
    }
    return u.length > 0 && (u.sort(), o.push(...u)), o;
  };
}, Gz = (n) => ({
  cache: Uz(n.cacheSize),
  parseClassName: Hz(n),
  sortModifiers: Pz(n),
  postfixLookupClassGroupIds: qz(n),
  ...Mz(n)
}), qz = (n) => {
  const i = /* @__PURE__ */ Object.create(null), r = n.postfixLookupClassGroups;
  if (r)
    for (let o = 0; o < r.length; o++)
      i[r[o]] = !0;
  return i;
}, Yz = /\s+/, Iz = (n, i) => {
  const {
    parseClassName: r,
    getClassGroupId: o,
    getConflictingClassGroupIds: u,
    sortModifiers: f,
    postfixLookupClassGroupIds: d
  } = i, h = [], y = n.trim().split(Yz);
  let g = "";
  for (let v = y.length - 1; v >= 0; v -= 1) {
    const m = y[v], {
      isExternal: b,
      modifiers: T,
      hasImportantModifier: w,
      baseClassName: A,
      maybePostfixModifierPosition: C
    } = r(m);
    if (b) {
      g = m + (g.length > 0 ? " " + g : g);
      continue;
    }
    let O = !!C, M;
    if (O) {
      const N = A.substring(0, C);
      M = o(N);
      const j = M && d[M] ? o(A) : void 0;
      j && j !== M && (M = j, O = !1);
    } else
      M = o(A);
    if (!M) {
      if (!O) {
        g = m + (g.length > 0 ? " " + g : g);
        continue;
      }
      if (M = o(A), !M) {
        g = m + (g.length > 0 ? " " + g : g);
        continue;
      }
      O = !1;
    }
    const z = T.length === 0 ? "" : T.length === 1 ? T[0] : f(T).join(":"), H = w ? z + Am : z, I = H + M;
    if (h.indexOf(I) > -1)
      continue;
    h.push(I);
    const K = u(M, O);
    for (let N = 0; N < K.length; ++N) {
      const j = K[N];
      h.push(H + j);
    }
    g = m + (g.length > 0 ? " " + g : g);
  }
  return g;
}, Xz = (...n) => {
  let i = 0, r, o, u = "";
  for (; i < n.length; )
    (r = n[i++]) && (o = L2(r)) && (u && (u += " "), u += o);
  return u;
}, L2 = (n) => {
  if (typeof n == "string")
    return n;
  let i, r = "";
  for (let o = 0; o < n.length; o++)
    n[o] && (i = L2(n[o])) && (r && (r += " "), r += i);
  return r;
}, Kz = (n, ...i) => {
  let r, o, u, f;
  const d = (y) => {
    const g = i.reduce((v, m) => m(v), n());
    return r = Gz(g), o = r.cache.get, u = r.cache.set, f = h, h(y);
  }, h = (y) => {
    const g = o(y);
    if (g)
      return g;
    const v = Iz(y, r);
    return u(y, v), v;
  };
  return f = d, (...y) => f(Xz(...y));
}, Fz = [], ye = (n) => {
  const i = (r) => r[n] || Fz;
  return i.isThemeGetter = !0, i.themeKey = n, i;
}, B2 = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, U2 = /^\((?:(\w[\w-]*):)?(.+)\)$/i, Zz = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, Qz = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, Jz = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, $z = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark)\(.+\)$/, Wz = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, tj = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, na = (n) => Zz.test(n), Mt = (n) => !!n && !Number.isNaN(Number(n)), Jn = (n) => !!n && Number.isInteger(Number(n)), kh = (n) => n.endsWith("%") && Mt(n.slice(0, -1)), bi = (n) => Qz.test(n), k2 = () => !0, ej = (n) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  Jz.test(n) && !$z.test(n)
), qp = () => !1, nj = (n) => Wz.test(n), ij = (n) => tj.test(n), aj = (n) => !dt(n) && !ht(n), rj = (n) => n.startsWith("@container") && (n[10] === "/" && n[11] !== void 0 || n[11] === "s" && n[16] !== void 0 && n.startsWith("-size/", 10) || n[11] === "n" && n[18] !== void 0 && n.startsWith("-normal/", 10)), sj = (n) => ua(n, G2, qp), dt = (n) => B2.test(n), ja = (n) => ua(n, q2, ej), US = (n) => ua(n, mj, Mt), oj = (n) => ua(n, I2, k2), lj = (n) => ua(n, Y2, qp), kS = (n) => ua(n, H2, qp), uj = (n) => ua(n, P2, ij), Tu = (n) => ua(n, X2, nj), ht = (n) => U2.test(n), yo = (n) => Fa(n, q2), cj = (n) => Fa(n, Y2), HS = (n) => Fa(n, H2), fj = (n) => Fa(n, G2), dj = (n) => Fa(n, P2), Eu = (n) => Fa(n, X2, !0), hj = (n) => Fa(n, I2, !0), ua = (n, i, r) => {
  const o = B2.exec(n);
  return o ? o[1] ? i(o[1]) : r(o[2]) : !1;
}, Fa = (n, i, r = !1) => {
  const o = U2.exec(n);
  return o ? o[1] ? i(o[1]) : r : !1;
}, H2 = (n) => n === "position" || n === "percentage", P2 = (n) => n === "image" || n === "url", G2 = (n) => n === "length" || n === "size" || n === "bg-size", q2 = (n) => n === "length", mj = (n) => n === "number", Y2 = (n) => n === "family-name", I2 = (n) => n === "number" || n === "weight", X2 = (n) => n === "shadow", pj = () => {
  const n = ye("color"), i = ye("font"), r = ye("text"), o = ye("font-weight"), u = ye("tracking"), f = ye("leading"), d = ye("breakpoint"), h = ye("container"), y = ye("spacing"), g = ye("radius"), v = ye("shadow"), m = ye("inset-shadow"), b = ye("text-shadow"), T = ye("drop-shadow"), w = ye("blur"), A = ye("perspective"), C = ye("aspect"), O = ye("ease"), M = ye("animate"), z = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], H = () => [
    "center",
    "top",
    "bottom",
    "left",
    "right",
    "top-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-top",
    "top-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-top",
    "bottom-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-bottom",
    "bottom-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-bottom"
  ], I = () => [...H(), ht, dt], K = () => ["auto", "hidden", "clip", "visible", "scroll"], N = () => ["auto", "contain", "none"], j = () => [ht, dt, y], Q = () => [na, "full", "auto", ...j()], nt = () => [Jn, "none", "subgrid", ht, dt], ot = () => ["auto", {
    span: ["full", Jn, ht, dt]
  }, Jn, ht, dt], it = () => [Jn, "auto", ht, dt], vt = () => ["auto", "min", "max", "fr", ht, dt], At = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], at = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], U = () => ["auto", ...j()], G = () => [na, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...j()], F = () => [h, na, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...j()], Z = () => [na, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...j()], k = () => [n, ht, dt], tt = () => [...H(), HS, kS, {
    position: [ht, dt]
  }], ut = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], yt = () => ["auto", "cover", "contain", fj, sj, {
    size: [ht, dt]
  }], D = () => [kh, yo, ja], q = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    g,
    ht,
    dt
  ], W = () => ["", Mt, yo, ja], et = () => ["solid", "dashed", "dotted", "double"], ct = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], lt = () => [Mt, kh, HS, kS], Tt = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    w,
    ht,
    dt
  ], rt = () => ["none", Mt, ht, dt], gt = () => ["none", Mt, ht, dt], Ut = () => [Mt, ht, dt], St = () => [na, "full", ...j()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [bi],
      breakpoint: [bi],
      color: [k2],
      container: [bi],
      "drop-shadow": [bi],
      ease: ["in", "out", "in-out"],
      font: [aj],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [bi],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [bi],
      shadow: [bi],
      spacing: ["px", Mt],
      text: [bi],
      "text-shadow": [bi],
      tracking: ["tighter", "tight", "normal", "wide", "wider", "widest"]
    },
    classGroups: {
      // --------------
      // --- Layout ---
      // --------------
      /**
       * Aspect Ratio
       * @see https://tailwindcss.com/docs/aspect-ratio
       */
      aspect: [{
        aspect: ["auto", "square", na, dt, ht, C]
      }],
      /**
       * Container
       * @see https://tailwindcss.com/docs/container
       * @deprecated since Tailwind CSS v4.0.0
       */
      container: ["container"],
      /**
       * Container Type
       * @see https://tailwindcss.com/docs/responsive-design#container-queries
       */
      "container-type": [{
        "@container": ["", "normal", "size", ht, dt]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [rj],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [Mt, "auto", dt, ht, h]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": z()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": z()
      }],
      /**
       * Break Inside
       * @see https://tailwindcss.com/docs/break-inside
       */
      "break-inside": [{
        "break-inside": ["auto", "avoid", "avoid-page", "avoid-column"]
      }],
      /**
       * Box Decoration Break
       * @see https://tailwindcss.com/docs/box-decoration-break
       */
      "box-decoration": [{
        "box-decoration": ["slice", "clone"]
      }],
      /**
       * Box Sizing
       * @see https://tailwindcss.com/docs/box-sizing
       */
      box: [{
        box: ["border", "content"]
      }],
      /**
       * Display
       * @see https://tailwindcss.com/docs/display
       */
      display: ["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"],
      /**
       * Screen Reader Only
       * @see https://tailwindcss.com/docs/display#screen-reader-only
       */
      sr: ["sr-only", "not-sr-only"],
      /**
       * Floats
       * @see https://tailwindcss.com/docs/float
       */
      float: [{
        float: ["right", "left", "none", "start", "end"]
      }],
      /**
       * Clear
       * @see https://tailwindcss.com/docs/clear
       */
      clear: [{
        clear: ["left", "right", "both", "none", "start", "end"]
      }],
      /**
       * Isolation
       * @see https://tailwindcss.com/docs/isolation
       */
      isolation: ["isolate", "isolation-auto"],
      /**
       * Object Fit
       * @see https://tailwindcss.com/docs/object-fit
       */
      "object-fit": [{
        object: ["contain", "cover", "fill", "none", "scale-down"]
      }],
      /**
       * Object Position
       * @see https://tailwindcss.com/docs/object-position
       */
      "object-position": [{
        object: I()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: K()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": K()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": K()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: N()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": N()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": N()
      }],
      /**
       * Position
       * @see https://tailwindcss.com/docs/position
       */
      position: ["static", "fixed", "absolute", "relative", "sticky"],
      /**
       * Inset
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      inset: [{
        inset: Q()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": Q()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": Q()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": Q(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: Q()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": Q(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: Q()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": Q()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": Q()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: Q()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: Q()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: Q()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: Q()
      }],
      /**
       * Visibility
       * @see https://tailwindcss.com/docs/visibility
       */
      visibility: ["visible", "invisible", "collapse"],
      /**
       * Z-Index
       * @see https://tailwindcss.com/docs/z-index
       */
      z: [{
        z: [Jn, "auto", ht, dt]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [na, "full", "auto", h, ...j()]
      }],
      /**
       * Flex Direction
       * @see https://tailwindcss.com/docs/flex-direction
       */
      "flex-direction": [{
        flex: ["row", "row-reverse", "col", "col-reverse"]
      }],
      /**
       * Flex Wrap
       * @see https://tailwindcss.com/docs/flex-wrap
       */
      "flex-wrap": [{
        flex: ["nowrap", "wrap", "wrap-reverse"]
      }],
      /**
       * Flex
       * @see https://tailwindcss.com/docs/flex
       */
      flex: [{
        flex: [Mt, na, "auto", "initial", "none", dt]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", Mt, ht, dt]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", Mt, ht, dt]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [Jn, "first", "last", "none", ht, dt]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": nt()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: ot()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": it()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": it()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": nt()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: ot()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": it()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": it()
      }],
      /**
       * Grid Auto Flow
       * @see https://tailwindcss.com/docs/grid-auto-flow
       */
      "grid-flow": [{
        "grid-flow": ["row", "col", "dense", "row-dense", "col-dense"]
      }],
      /**
       * Grid Auto Columns
       * @see https://tailwindcss.com/docs/grid-auto-columns
       */
      "auto-cols": [{
        "auto-cols": vt()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": vt()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: j()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": j()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": j()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...At(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...at(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...at()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...At()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...at(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...at(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": At()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...at(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...at()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: j()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: j()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: j()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: j()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: j()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: j()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: j()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: j()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: j()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: j()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: j()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: U()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: U()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: U()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: U()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: U()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: U()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: U()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: U()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: U()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: U()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: U()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": j()
      }],
      /**
       * Space Between X Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x-reverse": ["space-x-reverse"],
      /**
       * Space Between Y
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y": [{
        "space-y": j()
      }],
      /**
       * Space Between Y Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y-reverse": ["space-y-reverse"],
      // --------------
      // --- Sizing ---
      // --------------
      /**
       * Size
       * @see https://tailwindcss.com/docs/width#setting-both-width-and-height
       */
      size: [{
        size: G()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...F()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...F()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...F()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...Z()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...Z()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...Z()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [h, "screen", ...G()]
      }],
      /**
       * Min-Width
       * @see https://tailwindcss.com/docs/min-width
       */
      "min-w": [{
        "min-w": [
          h,
          "screen",
          /** Deprecated. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "none",
          ...G()
        ]
      }],
      /**
       * Max-Width
       * @see https://tailwindcss.com/docs/max-width
       */
      "max-w": [{
        "max-w": [
          h,
          "screen",
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "prose",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          {
            screen: [d]
          },
          ...G()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...G()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...G()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...G()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", r, yo, ja]
      }],
      /**
       * Font Smoothing
       * @see https://tailwindcss.com/docs/font-smoothing
       */
      "font-smoothing": ["antialiased", "subpixel-antialiased"],
      /**
       * Font Style
       * @see https://tailwindcss.com/docs/font-style
       */
      "font-style": ["italic", "not-italic"],
      /**
       * Font Weight
       * @see https://tailwindcss.com/docs/font-weight
       */
      "font-weight": [{
        font: [o, hj, oj]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", kh, dt]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [cj, lj, i]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [dt]
      }],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-normal": ["normal-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-ordinal": ["ordinal"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-slashed-zero": ["slashed-zero"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-figure": ["lining-nums", "oldstyle-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-spacing": ["proportional-nums", "tabular-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
      /**
       * Letter Spacing
       * @see https://tailwindcss.com/docs/letter-spacing
       */
      tracking: [{
        tracking: [u, ht, dt]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [Mt, "none", ht, US]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: [
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          f,
          ...j()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", ht, dt]
      }],
      /**
       * List Style Position
       * @see https://tailwindcss.com/docs/list-style-position
       */
      "list-style-position": [{
        list: ["inside", "outside"]
      }],
      /**
       * List Style Type
       * @see https://tailwindcss.com/docs/list-style-type
       */
      "list-style-type": [{
        list: ["disc", "decimal", "none", ht, dt]
      }],
      /**
       * Text Alignment
       * @see https://tailwindcss.com/docs/text-align
       */
      "text-alignment": [{
        text: ["left", "center", "right", "justify", "start", "end"]
      }],
      /**
       * Placeholder Color
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://v3.tailwindcss.com/docs/placeholder-color
       */
      "placeholder-color": [{
        placeholder: k()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: k()
      }],
      /**
       * Text Decoration
       * @see https://tailwindcss.com/docs/text-decoration
       */
      "text-decoration": ["underline", "overline", "line-through", "no-underline"],
      /**
       * Text Decoration Style
       * @see https://tailwindcss.com/docs/text-decoration-style
       */
      "text-decoration-style": [{
        decoration: [...et(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [Mt, "from-font", "auto", ht, ja]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: k()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [Mt, "auto", ht, dt]
      }],
      /**
       * Text Transform
       * @see https://tailwindcss.com/docs/text-transform
       */
      "text-transform": ["uppercase", "lowercase", "capitalize", "normal-case"],
      /**
       * Text Overflow
       * @see https://tailwindcss.com/docs/text-overflow
       */
      "text-overflow": ["truncate", "text-ellipsis", "text-clip"],
      /**
       * Text Wrap
       * @see https://tailwindcss.com/docs/text-wrap
       */
      "text-wrap": [{
        text: ["wrap", "nowrap", "balance", "pretty"]
      }],
      /**
       * Text Indent
       * @see https://tailwindcss.com/docs/text-indent
       */
      indent: [{
        indent: j()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [Jn, ht, dt]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", ht, dt]
      }],
      /**
       * Whitespace
       * @see https://tailwindcss.com/docs/whitespace
       */
      whitespace: [{
        whitespace: ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"]
      }],
      /**
       * Word Break
       * @see https://tailwindcss.com/docs/word-break
       */
      break: [{
        break: ["normal", "words", "all", "keep"]
      }],
      /**
       * Overflow Wrap
       * @see https://tailwindcss.com/docs/overflow-wrap
       */
      wrap: [{
        wrap: ["break-word", "anywhere", "normal"]
      }],
      /**
       * Hyphens
       * @see https://tailwindcss.com/docs/hyphens
       */
      hyphens: [{
        hyphens: ["none", "manual", "auto"]
      }],
      /**
       * Content
       * @see https://tailwindcss.com/docs/content
       */
      content: [{
        content: ["none", ht, dt]
      }],
      // -------------------
      // --- Backgrounds ---
      // -------------------
      /**
       * Background Attachment
       * @see https://tailwindcss.com/docs/background-attachment
       */
      "bg-attachment": [{
        bg: ["fixed", "local", "scroll"]
      }],
      /**
       * Background Clip
       * @see https://tailwindcss.com/docs/background-clip
       */
      "bg-clip": [{
        "bg-clip": ["border", "padding", "content", "text"]
      }],
      /**
       * Background Origin
       * @see https://tailwindcss.com/docs/background-origin
       */
      "bg-origin": [{
        "bg-origin": ["border", "padding", "content"]
      }],
      /**
       * Background Position
       * @see https://tailwindcss.com/docs/background-position
       */
      "bg-position": [{
        bg: tt()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: ut()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: yt()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, Jn, ht, dt],
          radial: ["", ht, dt],
          conic: ["", Jn, ht, dt]
        }, dj, uj]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: k()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: D()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: D()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: D()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: k()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: k()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: k()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: q()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": q()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": q()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": q()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": q()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": q()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": q()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": q()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": q()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": q()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": q()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": q()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": q()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": q()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": q()
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: W()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": W()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": W()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": W()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": W()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": W()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": W()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": W()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": W()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": W()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": W()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": W()
      }],
      /**
       * Divide Width X Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x-reverse": ["divide-x-reverse"],
      /**
       * Divide Width Y
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y": [{
        "divide-y": W()
      }],
      /**
       * Divide Width Y Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y-reverse": ["divide-y-reverse"],
      /**
       * Border Style
       * @see https://tailwindcss.com/docs/border-style
       */
      "border-style": [{
        border: [...et(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...et(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: k()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": k()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": k()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": k()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": k()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": k()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": k()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": k()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": k()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": k()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": k()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: k()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...et(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [Mt, ht, dt]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", Mt, yo, ja]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: k()
      }],
      // ---------------
      // --- Effects ---
      // ---------------
      /**
       * Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow
       */
      shadow: [{
        shadow: [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          // Deprecated since Tailwind CSS v4.0.0
          "inner",
          "none",
          v,
          Eu,
          Tu
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: k()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", m, Eu, Tu]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": k()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: W()
      }],
      /**
       * Ring Width Inset
       * @see https://v3.tailwindcss.com/docs/ring-width#inset-rings
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-w-inset": ["ring-inset"],
      /**
       * Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-ring-color
       */
      "ring-color": [{
        ring: k()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [Mt, ja]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": k()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": W()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": k()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", b, Eu, Tu]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": k()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [Mt, ht, dt]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...ct(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": ct()
      }],
      /**
       * Mask Clip
       * @see https://tailwindcss.com/docs/mask-clip
       */
      "mask-clip": [{
        "mask-clip": ["border", "padding", "content", "fill", "stroke", "view"]
      }, "mask-no-clip"],
      /**
       * Mask Composite
       * @see https://tailwindcss.com/docs/mask-composite
       */
      "mask-composite": [{
        mask: ["add", "subtract", "intersect", "exclude"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image-linear-pos": [{
        "mask-linear": [Mt]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": lt()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": lt()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": k()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": k()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": lt()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": lt()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": k()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": k()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": lt()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": lt()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": k()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": k()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": lt()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": lt()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": k()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": k()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": lt()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": lt()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": k()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": k()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": lt()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": lt()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": k()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": k()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": lt()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": lt()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": k()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": k()
      }],
      "mask-image-radial": [{
        "mask-radial": [ht, dt]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": lt()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": lt()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": k()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": k()
      }],
      "mask-image-radial-shape": [{
        "mask-radial": ["circle", "ellipse"]
      }],
      "mask-image-radial-size": [{
        "mask-radial": [{
          closest: ["side", "corner"],
          farthest: ["side", "corner"]
        }]
      }],
      "mask-image-radial-pos": [{
        "mask-radial-at": H()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [Mt]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": lt()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": lt()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": k()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": k()
      }],
      /**
       * Mask Mode
       * @see https://tailwindcss.com/docs/mask-mode
       */
      "mask-mode": [{
        mask: ["alpha", "luminance", "match"]
      }],
      /**
       * Mask Origin
       * @see https://tailwindcss.com/docs/mask-origin
       */
      "mask-origin": [{
        "mask-origin": ["border", "padding", "content", "fill", "stroke", "view"]
      }],
      /**
       * Mask Position
       * @see https://tailwindcss.com/docs/mask-position
       */
      "mask-position": [{
        mask: tt()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: ut()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: yt()
      }],
      /**
       * Mask Type
       * @see https://tailwindcss.com/docs/mask-type
       */
      "mask-type": [{
        "mask-type": ["alpha", "luminance"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image": [{
        mask: ["none", ht, dt]
      }],
      // ---------------
      // --- Filters ---
      // ---------------
      /**
       * Filter
       * @see https://tailwindcss.com/docs/filter
       */
      filter: [{
        filter: [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          ht,
          dt
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: Tt()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [Mt, ht, dt]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [Mt, ht, dt]
      }],
      /**
       * Drop Shadow
       * @see https://tailwindcss.com/docs/drop-shadow
       */
      "drop-shadow": [{
        "drop-shadow": [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          "none",
          T,
          Eu,
          Tu
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": k()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", Mt, ht, dt]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [Mt, ht, dt]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", Mt, ht, dt]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [Mt, ht, dt]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", Mt, ht, dt]
      }],
      /**
       * Backdrop Filter
       * @see https://tailwindcss.com/docs/backdrop-filter
       */
      "backdrop-filter": [{
        "backdrop-filter": [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          ht,
          dt
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": Tt()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [Mt, ht, dt]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [Mt, ht, dt]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", Mt, ht, dt]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [Mt, ht, dt]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", Mt, ht, dt]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [Mt, ht, dt]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [Mt, ht, dt]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", Mt, ht, dt]
      }],
      // --------------
      // --- Tables ---
      // --------------
      /**
       * Border Collapse
       * @see https://tailwindcss.com/docs/border-collapse
       */
      "border-collapse": [{
        border: ["collapse", "separate"]
      }],
      /**
       * Border Spacing
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing": [{
        "border-spacing": j()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": j()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": j()
      }],
      /**
       * Table Layout
       * @see https://tailwindcss.com/docs/table-layout
       */
      "table-layout": [{
        table: ["auto", "fixed"]
      }],
      /**
       * Caption Side
       * @see https://tailwindcss.com/docs/caption-side
       */
      caption: [{
        caption: ["top", "bottom"]
      }],
      // ---------------------------------
      // --- Transitions and Animation ---
      // ---------------------------------
      /**
       * Transition Property
       * @see https://tailwindcss.com/docs/transition-property
       */
      transition: [{
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", ht, dt]
      }],
      /**
       * Transition Behavior
       * @see https://tailwindcss.com/docs/transition-behavior
       */
      "transition-behavior": [{
        transition: ["normal", "discrete"]
      }],
      /**
       * Transition Duration
       * @see https://tailwindcss.com/docs/transition-duration
       */
      duration: [{
        duration: [Mt, "initial", ht, dt]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", O, ht, dt]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [Mt, ht, dt]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", M, ht, dt]
      }],
      // ------------------
      // --- Transforms ---
      // ------------------
      /**
       * Backface Visibility
       * @see https://tailwindcss.com/docs/backface-visibility
       */
      backface: [{
        backface: ["hidden", "visible"]
      }],
      /**
       * Perspective
       * @see https://tailwindcss.com/docs/perspective
       */
      perspective: [{
        perspective: [A, ht, dt]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": I()
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: rt()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": rt()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": rt()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": rt()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: gt()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": gt()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": gt()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": gt()
      }],
      /**
       * Scale 3D
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-3d": ["scale-3d"],
      /**
       * Skew
       * @see https://tailwindcss.com/docs/skew
       */
      skew: [{
        skew: Ut()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": Ut()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": Ut()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [ht, dt, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: I()
      }],
      /**
       * Transform Style
       * @see https://tailwindcss.com/docs/transform-style
       */
      "transform-style": [{
        transform: ["3d", "flat"]
      }],
      /**
       * Translate
       * @see https://tailwindcss.com/docs/translate
       */
      translate: [{
        translate: St()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": St()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": St()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": St()
      }],
      /**
       * Translate None
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-none": ["translate-none"],
      /**
       * Zoom
       * @see https://tailwindcss.com/docs/zoom
       */
      zoom: [{
        zoom: [Jn, ht, dt]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: k()
      }],
      /**
       * Appearance
       * @see https://tailwindcss.com/docs/appearance
       */
      appearance: [{
        appearance: ["none", "auto"]
      }],
      /**
       * Caret Color
       * @see https://tailwindcss.com/docs/just-in-time-mode#caret-color-utilities
       */
      "caret-color": [{
        caret: k()
      }],
      /**
       * Color Scheme
       * @see https://tailwindcss.com/docs/color-scheme
       */
      "color-scheme": [{
        scheme: ["normal", "dark", "light", "light-dark", "only-dark", "only-light"]
      }],
      /**
       * Cursor
       * @see https://tailwindcss.com/docs/cursor
       */
      cursor: [{
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", ht, dt]
      }],
      /**
       * Field Sizing
       * @see https://tailwindcss.com/docs/field-sizing
       */
      "field-sizing": [{
        "field-sizing": ["fixed", "content"]
      }],
      /**
       * Pointer Events
       * @see https://tailwindcss.com/docs/pointer-events
       */
      "pointer-events": [{
        "pointer-events": ["auto", "none"]
      }],
      /**
       * Resize
       * @see https://tailwindcss.com/docs/resize
       */
      resize: [{
        resize: ["none", "", "y", "x"]
      }],
      /**
       * Scroll Behavior
       * @see https://tailwindcss.com/docs/scroll-behavior
       */
      "scroll-behavior": [{
        scroll: ["auto", "smooth"]
      }],
      /**
       * Scrollbar Thumb Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-thumb-color": [{
        "scrollbar-thumb": k()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": k()
      }],
      /**
       * Scrollbar Gutter
       * @see https://tailwindcss.com/docs/scrollbar-gutter
       */
      "scrollbar-gutter": [{
        "scrollbar-gutter": ["auto", "stable", "both"]
      }],
      /**
       * Scrollbar Width
       * @see https://tailwindcss.com/docs/scrollbar-width
       */
      "scrollbar-w": [{
        scrollbar: ["auto", "thin", "none"]
      }],
      /**
       * Scroll Margin
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-m": [{
        "scroll-m": j()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": j()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": j()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": j()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": j()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": j()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": j()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": j()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": j()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": j()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": j()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": j()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": j()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": j()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": j()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": j()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": j()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": j()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": j()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": j()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": j()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": j()
      }],
      /**
       * Scroll Snap Align
       * @see https://tailwindcss.com/docs/scroll-snap-align
       */
      "snap-align": [{
        snap: ["start", "end", "center", "align-none"]
      }],
      /**
       * Scroll Snap Stop
       * @see https://tailwindcss.com/docs/scroll-snap-stop
       */
      "snap-stop": [{
        snap: ["normal", "always"]
      }],
      /**
       * Scroll Snap Type
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-type": [{
        snap: ["none", "x", "y", "both"]
      }],
      /**
       * Scroll Snap Type Strictness
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-strictness": [{
        snap: ["mandatory", "proximity"]
      }],
      /**
       * Touch Action
       * @see https://tailwindcss.com/docs/touch-action
       */
      touch: [{
        touch: ["auto", "none", "manipulation"]
      }],
      /**
       * Touch Action X
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-x": [{
        "touch-pan": ["x", "left", "right"]
      }],
      /**
       * Touch Action Y
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-y": [{
        "touch-pan": ["y", "up", "down"]
      }],
      /**
       * Touch Action Pinch Zoom
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-pz": ["touch-pinch-zoom"],
      /**
       * User Select
       * @see https://tailwindcss.com/docs/user-select
       */
      select: [{
        select: ["none", "text", "all", "auto"]
      }],
      /**
       * Will Change
       * @see https://tailwindcss.com/docs/will-change
       */
      "will-change": [{
        "will-change": ["auto", "scroll", "contents", "transform", ht, dt]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...k()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [Mt, yo, ja, US]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...k()]
      }],
      // ---------------------
      // --- Accessibility ---
      // ---------------------
      /**
       * Forced Color Adjust
       * @see https://tailwindcss.com/docs/forced-color-adjust
       */
      "forced-color-adjust": [{
        "forced-color-adjust": ["auto", "none"]
      }]
    },
    conflictingClassGroups: {
      "container-named": ["container-type"],
      overflow: ["overflow-x", "overflow-y"],
      overscroll: ["overscroll-x", "overscroll-y"],
      inset: ["inset-x", "inset-y", "inset-bs", "inset-be", "start", "end", "top", "right", "bottom", "left"],
      "inset-x": ["start", "end", "right", "left"],
      "inset-y": ["inset-bs", "inset-be", "top", "bottom"],
      flex: ["basis", "grow", "shrink"],
      gap: ["gap-x", "gap-y"],
      p: ["px", "py", "ps", "pe", "pbs", "pbe", "pt", "pr", "pb", "pl"],
      px: ["ps", "pe", "pr", "pl"],
      py: ["pbs", "pbe", "pt", "pb"],
      m: ["mx", "my", "ms", "me", "mbs", "mbe", "mt", "mr", "mb", "ml"],
      mx: ["ms", "me", "mr", "ml"],
      my: ["mbs", "mbe", "mt", "mb"],
      size: ["w", "h"],
      "font-size": ["leading"],
      "fvn-normal": ["fvn-ordinal", "fvn-slashed-zero", "fvn-figure", "fvn-spacing", "fvn-fraction"],
      "fvn-ordinal": ["fvn-normal"],
      "fvn-slashed-zero": ["fvn-normal"],
      "fvn-figure": ["fvn-normal"],
      "fvn-spacing": ["fvn-normal"],
      "fvn-fraction": ["fvn-normal"],
      "line-clamp": ["display", "overflow"],
      rounded: ["rounded-s", "rounded-e", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-ss", "rounded-se", "rounded-ee", "rounded-es", "rounded-tl", "rounded-tr", "rounded-br", "rounded-bl"],
      "rounded-s": ["rounded-ss", "rounded-es"],
      "rounded-e": ["rounded-se", "rounded-ee"],
      "rounded-t": ["rounded-tl", "rounded-tr"],
      "rounded-r": ["rounded-tr", "rounded-br"],
      "rounded-b": ["rounded-br", "rounded-bl"],
      "rounded-l": ["rounded-tl", "rounded-bl"],
      "border-spacing": ["border-spacing-x", "border-spacing-y"],
      "border-w": ["border-w-x", "border-w-y", "border-w-s", "border-w-e", "border-w-bs", "border-w-be", "border-w-t", "border-w-r", "border-w-b", "border-w-l"],
      "border-w-x": ["border-w-s", "border-w-e", "border-w-r", "border-w-l"],
      "border-w-y": ["border-w-bs", "border-w-be", "border-w-t", "border-w-b"],
      "border-color": ["border-color-x", "border-color-y", "border-color-s", "border-color-e", "border-color-bs", "border-color-be", "border-color-t", "border-color-r", "border-color-b", "border-color-l"],
      "border-color-x": ["border-color-s", "border-color-e", "border-color-r", "border-color-l"],
      "border-color-y": ["border-color-bs", "border-color-be", "border-color-t", "border-color-b"],
      translate: ["translate-x", "translate-y", "translate-none"],
      "translate-none": ["translate", "translate-x", "translate-y", "translate-z"],
      "scroll-m": ["scroll-mx", "scroll-my", "scroll-ms", "scroll-me", "scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"],
      "scroll-mx": ["scroll-ms", "scroll-me", "scroll-mr", "scroll-ml"],
      "scroll-my": ["scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mb"],
      "scroll-p": ["scroll-px", "scroll-py", "scroll-ps", "scroll-pe", "scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"],
      "scroll-px": ["scroll-ps", "scroll-pe", "scroll-pr", "scroll-pl"],
      "scroll-py": ["scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pb"],
      touch: ["touch-x", "touch-y", "touch-pz"],
      "touch-x": ["touch"],
      "touch-y": ["touch"],
      "touch-pz": ["touch"]
    },
    conflictingClassGroupModifiers: {
      "font-size": ["leading"]
    },
    postfixLookupClassGroups: ["container-type"],
    orderSensitiveModifiers: ["*", "**", "after", "backdrop", "before", "details-content", "file", "first-letter", "first-line", "marker", "placeholder", "selection"]
  };
}, gj = /* @__PURE__ */ Kz(pj);
function pe(...n) {
  return gj(N2(n));
}
const yj = Pp(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function us({
  className: n,
  variant: i = "default",
  size: r = "default",
  asChild: o = !1,
  ...u
}) {
  const f = o ? ZT : "button";
  return /* @__PURE__ */ E.jsx(
    f,
    {
      "data-slot": "button",
      "data-variant": i,
      "data-size": r,
      className: pe(yj({ variant: i, size: r, className: n })),
      ...u
    }
  );
}
const vj = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="220 85 560 390" fill="none" aria-hidden="true" focusable="false">
  <title id="intro-title">EmbodiedAR · 伸手相遇</title>
  <desc id="intro-desc">浅色背景上的简约矢量插画。左侧机器人和右侧的人相向伸手，等待用户移动人的手完成握手。角色与手臂关节分别分组，便于后续制作交互。</desc>
  <defs>
    <linearGradient id="intro-background" x1="500" y1="0" x2="500" y2="600" gradientUnits="userSpaceOnUse">
      <stop stop-color="var(--intro-paper)"/><stop offset="1" stop-color="var(--intro-paper)"/>
    </linearGradient>
    <linearGradient id="intro-robot-shell" x1="265" y1="244" x2="376" y2="420" gradientUnits="userSpaceOnUse">
      <stop stop-color="var(--intro-shell)"/><stop offset="1" stop-color="var(--intro-shell-shade)"/>
    </linearGradient>
    <linearGradient id="intro-shirt" x1="620" y1="248" x2="719" y2="422" gradientUnits="userSpaceOnUse">
      <stop stop-color="var(--intro-shell-shade)"/><stop offset="1" stop-color="var(--intro-shirt-shade)"/>
    </linearGradient>
  </defs>
  <g stroke="var(--intro-ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <circle id="intro-contact-ring" cx="482" cy="297" r="14" opacity="0" fill="none" stroke="var(--intro-glow-ink, #76989d)" stroke-width="1.3" />
    <g id="intro-robot">
      <g id="intro-robot-resting-arm">
        <path d="M272 273 250 323 254 373" stroke="var(--intro-ink)" stroke-width="29"/>
        <path d="M272 273 250 323 254 373" stroke="var(--intro-shell-shade)" stroke-width="24"/>
        <circle cx="250" cy="323" r="10" fill="var(--intro-paper)"/>
        <circle cx="250" cy="323" r="3" fill="#B0BBC5" stroke="none"/>
        <rect x="244" y="368" width="22" height="28" rx="9" fill="var(--intro-shell)"/>
        <path d="M254 382v6" stroke="#96A3AF"/>
      </g>
      <g id="intro-robot-neck">
        <rect x="308" y="218" width="26" height="30" rx="8" fill="var(--intro-shirt)"/>
        <path d="M310 233h22" stroke="#A6B2BD"/>
      </g>
      <g id="intro-robot-body">
        <path d="M290 246h58c19 0 30 15 30 34l-10 117c-1 16-12 25-27 25h-44c-16 0-26-9-28-25l-8-117c-1-19 11-34 29-34Z" fill="url(#intro-robot-shell)"/>
        <path d="M280 386h86" stroke="#B7C2CC"/>
        <path d="M293 270h53" stroke="#C7D0D8"/>
        <rect x="300" y="290" width="38" height="29" rx="9" fill="var(--intro-shell)" stroke="#B7C2CC" stroke-width="1.5"/>
        <circle cx="312" cy="304.5" r="3" fill="#76989D" stroke="none"/>
        <path d="M322 304.5h7" stroke="#A7B4BE" stroke-width="2"/>
        <path d="M304 405h29" stroke="#B7C2CC"/>
      </g>
      <g id="intro-robot-head">
        <path d="M320 141v-15"/>
        <circle cx="320" cy="122" r="4" fill="var(--intro-shell)"/>
        <rect x="262" y="170" width="14" height="30" rx="7" fill="var(--intro-shirt)"/>
        <rect x="274" y="142" width="99" height="83" rx="26" fill="var(--intro-shell)"/>
        <path d="M290 155h27" stroke="#D6DEE5"/>
        <rect x="288" y="163" width="74" height="43" rx="15" fill="var(--intro-face)" stroke="none"/>
        <path d="M316 179v7M344 179v7" stroke="var(--intro-eyes)" stroke-width="4"/>
        <path d="M327 193q5 4 10 0" stroke="#B5C9CF" stroke-width="2"/>
      </g>
      <g id="intro-robot-reaching-arm">
        <g id="intro-robot-upper-arm" data-pivot="363 273">
          <path d="m363 273 38 39" stroke="var(--intro-ink)" stroke-width="30"/>
          <path d="m363 273 38 39" stroke="var(--intro-shell-shade)" stroke-width="25"/>
          <circle cx="363" cy="273" r="13" fill="var(--intro-shell)"/>
          <circle cx="363" cy="273" r="5" stroke="#B3BFC9" stroke-width="1.5"/>
        </g>
        <g id="intro-robot-forearm" data-pivot="401 312">
          <path d="m401 312 45-12" stroke="var(--intro-ink)" stroke-width="25"/>
          <path d="m401 312 45-12" stroke="var(--intro-shell)" stroke-width="20"/>
          <circle cx="401" cy="312" r="10" fill="var(--intro-shell)"/>
          <circle cx="401" cy="312" r="3" fill="#AAB8C3" stroke="none"/>
          <path d="m438 292 5 18" stroke="#B4C1CB" stroke-width="2"/>
        </g>
        <g id="intro-robot-hand" data-pivot="449 299">
          <path d="m448 291 10-7c3-2 6-1 7 2l1 5 14 1c4 0 5 5 2 7l-11 9c-3 2-7 3-11 2l-11-3Z" fill="var(--intro-shell)"/>
          <path d="m466 291-5 6m15 3-8 5" stroke="#96A6B3" stroke-width="1.5"/>
        </g>
      </g>
    </g>
    <g id="intro-human">
      <g id="intro-human-resting-arm">
        <path d="m714 273 23 48-6 53" stroke="var(--intro-ink)" stroke-width="29"/>
        <path d="m714 273 23 48-6 53" stroke="var(--intro-shirt)" stroke-width="24"/>
        <path d="m722 371-2 18c0 6 3 10 8 10s8-4 9-9l2-17Z" fill="var(--intro-paper)"/>
        <path d="m728 384-1 7" stroke="#A3AEB8" stroke-width="1.5"/>
      </g>
      <g id="intro-human-neck">
        <path d="m645 207-1 34-13 11 32 24 29-27-21-13v-33Z" fill="var(--intro-paper)"/>
        <path d="M645 221q15 5 26-9" stroke="#C1CBD3" stroke-width="1.5"/>
      </g>
      <g id="intro-human-body">
        <path d="m635 245-18 7c-14 6-19 17-17 35l10 117c1 11 7 18 19 18h73c12 0 18-7 19-18l8-117c2-18-4-29-20-36l-17-7c-8 14-16 20-28 20s-21-6-29-19Z" fill="url(#intro-shirt)"/>
        <path d="M632 248q14 28 33 28t30-28" stroke="#A5B3C0" stroke-width="1.5"/>
        <path d="M620 406h90" stroke="#A5B3C0" stroke-width="1.5"/>
        <path d="m700 335 5 47" stroke="#BDCAD4" stroke-width="1.5"/>
      </g>
      <g id="intro-human-head">
        <path d="M633 151c-11 12-13 22-13 36l-8 12c-2 3 0 6 4 6h6l3 12c2 8 10 12 20 10l25-7c15-5 26-21 26-40 0-26-16-43-38-43-11 0-19 5-25 14Z" fill="var(--intro-paper)"/>
        <path d="M624 167c-5-16 1-31 15-38 19-10 42-3 53 11 12 15 12 38 1 55l-12 8-4-27c-12-3-19-12-22-21-8 8-18 12-31 12Z" fill="var(--intro-hair)"/>
        <path d="M640 140q20-8 34 8" stroke="#7E8A95" stroke-width="1.5"/>
        <path d="M674 186c0-6 8-9 12-4s1 14-5 15" fill="var(--intro-paper)"/>
        <path d="M628 181h4" stroke-width="2"/>
        <path d="M628 210q5 2 9-1" stroke="#7E8D99" stroke-width="1.5"/>
      </g>
      <g id="intro-human-reaching-arm">
        <g id="intro-human-upper-arm" data-pivot="614 275">
          <path d="m614 275-39 54" stroke="var(--intro-ink)" stroke-width="31"/>
          <path d="m614 275-39 54" stroke="var(--intro-shirt)" stroke-width="26"/>
          <path d="m601 271 17 12" stroke="#B5C2CD" stroke-width="1.5"/>
        </g>
        <g id="intro-human-forearm" data-pivot="575 329">
          <path d="m575 329-45-13" stroke="var(--intro-ink)" stroke-width="26"/>
          <path d="m575 329-45-13" stroke="var(--intro-shirt)" stroke-width="21"/>
          <path d="m535 306-5 20" stroke="#9DACB9" stroke-width="2"/>
          <path d="m542 308-5 20" stroke="#C2CDD6" stroke-width="1.5"/>
        </g>
        <g id="intro-human-hand" data-pivot="526 315">
          <path d="m530 308-10-5-8-9c-2-2-6-1-6 2l2 7-13-3c-4-1-6 3-3 6l14 14c3 3 7 4 11 3l10-1Z" fill="var(--intro-paper)"/>
          <path d="m508 303 7 6m-15 0 9 8" stroke="#A1AEB9" stroke-width="1.5"/>
        </g>
      </g>
    </g>
    <g id="intro-grip" opacity="0">
      <path d="m448 291 10-5q4-2 8 2l8 4 10-1q3 0 6 3l2 6-12 11q-5 3-10 0l-9-1-12-3Z" fill="var(--intro-shell)"/>
      <path d="m506 295-9-3-8-6q-3-2-5 1l-4 5-8 2q-3 1-1 4t6 2l6-2 6 6-7 7q-2 2 0 4t5 0l10-5 6-1Z" fill="var(--intro-paper)"/>
      <path d="m478 304 6 5m-10-1 6 5" stroke="#96A6B3" stroke-width="1.5"/>
    </g>
  </g>
</svg>
`, bj = [
  [[95, 240], [166, 204], [224, 263], [190, 328]],
  [[1215, 225], [1290, 270], [1350, 231], [1322, 341]],
  [[92, 563], [160, 604], [205, 556]],
  [[1224, 588], [1294, 540], [1352, 605]]
];
function Sj({ x: n, y: i, active: r }) {
  return /* @__PURE__ */ E.jsx("div", { className: "opening-backdrop", "aria-hidden": "true", children: /* @__PURE__ */ E.jsxs(on.div, { className: "opening-atmosphere", style: { x: n, y: i }, children: [
    /* @__PURE__ */ E.jsx(
      on.div,
      {
        className: "opening-halo opening-halo-left",
        animate: { scale: r ? [1, 1.05, 1] : 1, opacity: r ? [0.65, 0.9, 0.65] : 0.7 },
        transition: { duration: r ? 9 : 0.4, repeat: r ? 1 / 0 : 0, ease: "easeInOut" }
      }
    ),
    /* @__PURE__ */ E.jsx(
      on.div,
      {
        className: "opening-halo opening-halo-right",
        animate: { scale: r ? [1.04, 1, 1.04] : 1, opacity: r ? [0.8, 0.55, 0.8] : 0.65 },
        transition: { duration: r ? 11 : 0.4, repeat: r ? 1 / 0 : 0, ease: "easeInOut" }
      }
    ),
    /* @__PURE__ */ E.jsx("svg", { className: "opening-grid", viewBox: "0 0 1440 1000", preserveAspectRatio: "none", fill: "none", children: /* @__PURE__ */ E.jsxs("g", { children: [
      Array.from({ length: 25 }, (o, u) => {
        const f = -1080 + u * 150;
        return /* @__PURE__ */ E.jsx("path", { d: `M${720 + (f - 720) * 0.09} 460L${f} 1100` }, u);
      }),
      Array.from({ length: 13 }, (o, u) => {
        const f = 460 + 640 * ((u + 1) / 13) ** 2;
        return /* @__PURE__ */ E.jsx("path", { d: `M-40 ${f}H1480` }, u);
      })
    ] }) }),
    /* @__PURE__ */ E.jsx("svg", { className: "opening-particles", viewBox: "0 0 1440 1000", preserveAspectRatio: "none", fill: "none", children: bj.map((o, u) => /* @__PURE__ */ E.jsxs(
      on.g,
      {
        className: `opening-cluster opening-cluster-${u}`,
        animate: { x: r ? [0, u % 2 ? -7 : 7, 0] : 0, y: r ? [0, u % 2 ? 9 : -9, 0] : 0 },
        transition: { duration: r ? 8 + u * 1.5 : 0.4, repeat: r ? 1 / 0 : 0, ease: "easeInOut" },
        children: [
          /* @__PURE__ */ E.jsx("path", { d: o.map(([f, d], h) => `${h ? "L" : "M"}${f} ${d}`).join(" ") }),
          o.map(([f, d], h) => /* @__PURE__ */ E.jsx("circle", { cx: f, cy: d, r: h === 1 ? 3 : 2 }, h))
        ]
      },
      u
    )) })
  ] }) });
}
const K2 = "embodiedar-opening-seen", Yr = { x: 482, y: 297 }, Ir = { x: 614, y: 275 }, Xr = Math.hypot(39, 54), Hh = Math.hypot(45, 13), nc = (n) => n * 180 / Math.PI, Ti = (n, i, r) => Math.max(i, Math.min(r, n));
function PS(n, i) {
  const r = n - Ir.x, o = i - Ir.y, u = Ti(Math.hypot(r, o), Math.abs(Xr - Hh) + 2, Xr + Hh - 1), f = Math.atan2(o, r), d = Math.acos(Ti((Xr ** 2 + u ** 2 - Hh ** 2) / (2 * Xr * u), -1, 1)), h = f - d, y = { x: Ir.x + Xr * Math.cos(h), y: Ir.y + Xr * Math.sin(h) }, g = { x: Ir.x + u * Math.cos(f), y: Ir.y + u * Math.sin(f) };
  return { elbow: y, wrist: g, upperAngle: nc(h), forearmAngle: nc(Math.atan2(g.y - y.y, g.x - y.x)) };
}
function GS() {
  try {
    sessionStorage.setItem(K2, "1");
  } catch {
  }
}
function xj() {
  const [n, i] = x.useState(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return GS(), !1;
    try {
      return sessionStorage.getItem(K2) !== "1";
    } catch {
      return !0;
    }
  }), r = x.useCallback(() => {
    GS(), i(!1);
  }, []);
  return n ? /* @__PURE__ */ E.jsx(Tj, { onFinish: r }) : null;
}
function Tj({ onFinish: n }) {
  const [i, r] = x.useState(null), o = x.useRef(() => {
  }), u = x.useRef(() => {
  }), [f, d] = x.useState("waiting"), h = pu(530, { stiffness: 240, damping: 29, mass: 0.7 }), y = pu(316, { stiffness: 240, damping: 29, mass: 0.7 }), g = pu(0, { stiffness: 45, damping: 22 }), v = pu(0, { stiffness: 45, damping: 22 });
  return x.useEffect(() => {
    if (!i) return;
    const m = i, b = m.querySelector(".opening-art > svg"), T = (St) => b.querySelector(`#intro-${St}`), w = T("human-upper-arm"), A = T("human-forearm"), C = T("human-hand"), O = T("robot-reaching-arm"), M = T("grip"), z = T("robot-hand"), H = b.querySelector("#intro-contact-ring"), I = T("robot"), K = T("human"), N = m.querySelector(".opening-backdrop"), j = m.querySelectorAll(".opening-copy");
    let Q = "waiting", nt = !1, ot = !1, it = !1, vt = null, At, at = 0, U = 0;
    const G = [], F = window.matchMedia("(prefers-reduced-motion: reduce)");
    function Z() {
      clearTimeout(At), At = void 0;
    }
    function k() {
      nt || Q === "closed" || (Q = "closed", Z(), n());
    }
    function tt() {
      const St = PS(h.get(), y.get() + at);
      w.setAttribute("transform", `rotate(${St.upperAngle - nc(Math.atan2(54, -39))} 614 275)`), A.setAttribute("transform", `translate(${St.elbow.x - 575} ${St.elbow.y - 329}) rotate(${St.forearmAngle - nc(Math.atan2(-13, -45))} 575 329)`), C.setAttribute("transform", `translate(${St.wrist.x - 530} ${St.wrist.y - 316})`), O.setAttribute("transform", `translate(0 ${at}) rotate(${-8 * U} 363 273)`), M.setAttribute("transform", `translate(0 ${at})`);
      const Ht = Math.hypot(St.wrist.x - 24 - Yr.x, St.wrist.y - 6 - Yr.y);
      Q !== "waiting" || !ot || (it && Ht < 14 ? At || (At = setTimeout(() => {
        At = void 0, yt();
      }, 200)) : Z());
    }
    async function ut(St, Ht, ue, Ft) {
      const xt = Lu(Ht, St, { duration: ue, ease: "easeInOut", onUpdate: Ft });
      G.push(xt), await xt;
    }
    async function yt() {
      if (Q !== "waiting" || nt || (Q = "greeting", Z(), d("greeting"), h.set(Yr.x + 24), y.set(Yr.y + 6), await ut(1, 0, 0.25, () => {
      }), nt || Q !== "greeting")) return;
      const St = (xt) => {
        M.style.opacity = String(xt), C.style.opacity = z.style.opacity = String(1 - xt);
      };
      if (await ut(1, 0, 0.12, St), nt || Q !== "greeting") return;
      const Ht = Lu(0, 1, { duration: 0.55, ease: "easeOut", onUpdate: (xt) => {
        H.setAttribute("r", String(14 + xt * 58)), H.style.opacity = String(Math.sin(xt * Math.PI) * 0.38);
      } });
      if (G.push(Ht), await ut([0, 3, -2, 0], 0, 0.4, (xt) => {
        at = xt, tt();
      }), nt || Q !== "greeting" || (await ut(0, 1, 0.12, St), nt || Q !== "greeting") || (h.set(548), y.set(330), await ut(1, 0, 0.3, (xt) => {
        U = xt, tt();
      }), nt || Q !== "greeting")) return;
      Q = "leaving", d("leaving");
      const ue = b.getScreenCTM()?.a || 1, Ft = window.innerWidth / ue * 0.65;
      await ut(1, 0, 0.95, (xt) => {
        I.setAttribute("transform", `translate(${-Ft * xt} 0)`), K.setAttribute("transform", `translate(${Ft * xt} 0)`);
        const Ve = String(1 - Ti((xt - 0.15) / 0.7, 0, 1));
        I.style.opacity = K.style.opacity = Ve, N.style.opacity = String(1 - Ti((xt - 0.2) / 0.65, 0, 1)), j.forEach((Bn) => {
          Bn.style.opacity = String(1 - Ti(xt * 3, 0, 1));
        });
      }), k();
    }
    function D() {
      if (Q === "closed") return;
      Q = "closed", Z(), G.forEach((Ht) => Ht.stop());
      const St = Lu(m, { opacity: 0 }, { duration: F.matches ? 0 : 0.15 });
      G.push(St), St.then(() => {
        nt || n();
      });
    }
    function q(St) {
      const Ht = b.getScreenCTM();
      return Ht ? new DOMPoint(St.clientX, St.clientY).matrixTransform(Ht.inverse()) : null;
    }
    function W(St) {
      if (Q !== "waiting" || St.pointerType !== "mouse" && vt !== St.pointerId) return;
      if (St.pointerType === "mouse" && (g.set(Ti((St.clientX / window.innerWidth - 0.5) * 12, -6, 6)), v.set(Ti((St.clientY / window.innerHeight - 0.5) * 8, -4, 4))), St.target.closest("button")) {
        Z(), ot = !1;
        return;
      }
      const Ht = q(St);
      Ht && (ot = !0, it = Math.hypot(Ht.x - Yr.x, Ht.y - Yr.y) < 32, it || Z(), h.set(Ti(Ht.x + 24, 494, 592)), y.set(Ti(Ht.y + 6, 290, 383)));
    }
    function et(St) {
      if (Q !== "waiting" || St.pointerType === "mouse") return;
      const Ht = q(St);
      if (!Ht) return;
      const ue = PS(h.get(), y.get()), Ft = b.getScreenCTM()?.a || 1;
      Math.hypot(Ht.x - (ue.wrist.x - 24), Ht.y - (ue.wrist.y - 6)) * Ft > 38 || (vt = St.pointerId, m.setPointerCapture(St.pointerId), W(St));
    }
    function ct() {
      vt = null, ot = !1, it = !1, Z();
    }
    function lt() {
      ct(), g.set(0), v.set(0);
    }
    function Tt(St) {
      St.pointerType === "mouse" && lt();
    }
    function rt() {
      F.matches && D();
    }
    o.current = () => {
      yt();
    }, u.current = D;
    const gt = h.on("change", tt), Ut = y.on("change", tt);
    return tt(), m.addEventListener("pointermove", W), m.addEventListener("pointerdown", et), m.addEventListener("pointerup", ct), m.addEventListener("pointercancel", ct), m.addEventListener("lostpointercapture", ct), m.addEventListener("pointerleave", Tt), window.addEventListener("blur", lt), F.addEventListener("change", rt), () => {
      nt = !0, Z(), G.forEach((St) => St.stop()), gt(), Ut(), h.stop(), y.stop(), g.stop(), v.stop(), m.removeEventListener("pointermove", W), m.removeEventListener("pointerdown", et), m.removeEventListener("pointerup", ct), m.removeEventListener("pointercancel", ct), m.removeEventListener("lostpointercapture", ct), m.removeEventListener("pointerleave", Tt), window.removeEventListener("blur", lt), F.removeEventListener("change", rt);
    };
  }, [i, n, h, y, g, v]), /* @__PURE__ */ E.jsx(YE, { open: !0, children: /* @__PURE__ */ E.jsx(KE, { children: /* @__PURE__ */ E.jsx(FE, { asChild: !0, onEscapeKeyDown: (m) => {
    m.preventDefault(), u.current();
  }, onPointerDownOutside: (m) => m.preventDefault(), onCloseAutoFocus: (m) => m.preventDefault(), children: /* @__PURE__ */ E.jsxs("section", { ref: r, className: "opening-experience", "data-phase": f, children: [
    /* @__PURE__ */ E.jsx(Sj, { x: g, y: v, active: f === "waiting" }),
    /* @__PURE__ */ E.jsxs("div", { className: "opening-title opening-copy", children: [
      /* @__PURE__ */ E.jsx(QE, { asChild: !0, children: /* @__PURE__ */ E.jsx(on.h2, { "aria-label": "EmbodiedAR", animate: { letterSpacing: f === "waiting" ? ".26em" : ".36em" }, transition: { duration: 0.45 }, children: Array.from("EmbodiedAR").map((m, b) => /* @__PURE__ */ E.jsx(on.span, { "aria-hidden": "true", className: "opening-letter", initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: b * 0.1, ease: "easeOut" }, children: m }, b)) }) }),
      /* @__PURE__ */ E.jsx(on.p, { initial: { opacity: 0, y: 5 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: 0.25 }, children: "人与机器人，在此相遇" })
    ] }),
    /* @__PURE__ */ E.jsx("div", { className: "opening-art", dangerouslySetInnerHTML: { __html: vj } }),
    /* @__PURE__ */ E.jsxs("div", { className: "opening-instructions opening-copy", children: [
      /* @__PURE__ */ E.jsx(JE, { asChild: !0, children: /* @__PURE__ */ E.jsx("div", { className: "opening-description", "aria-live": "polite", children: /* @__PURE__ */ E.jsx(LO, { mode: "wait", initial: !1, children: /* @__PURE__ */ E.jsx(on.p, { initial: { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.15 }, children: f === "waiting" ? /* @__PURE__ */ E.jsxs(on.span, { animate: { opacity: [0.72, 1, 0.72] }, transition: { duration: 3.2, repeat: 1 / 0, ease: "easeInOut" }, children: [
        /* @__PURE__ */ E.jsx("span", { className: "opening-mouse-hint", children: "移动鼠标，与机器人握手" }),
        /* @__PURE__ */ E.jsx("span", { className: "opening-touch-hint", children: "拖动人的手，与机器人握手" })
      ] }) : "握手成功，欢迎来到EmbodiedAR" }, f === "waiting" ? "waiting" : "success") }) }) }),
      /* @__PURE__ */ E.jsxs(us, { variant: "ghost", size: "sm", disabled: f !== "waiting", onClick: () => o.current(), children: [
        "握手进入",
        /* @__PURE__ */ E.jsx(rN, { "aria-hidden": "true" })
      ] })
    ] }),
    /* @__PURE__ */ E.jsxs(us, { className: "opening-skip", variant: "ghost", size: "sm", onClick: () => u.current(), autoFocus: !0, children: [
      "跳过",
      /* @__PURE__ */ E.jsx("span", { className: "opening-escape", children: "Esc" })
    ] })
  ] }) }) }) });
}
const Ej = o5, Aj = m5, Cj = p5;
function wj({ className: n, children: i, ...r }) {
  const o = gc();
  return /* @__PURE__ */ E.jsxs(l5, { children: [
    /* @__PURE__ */ E.jsx(u5, { asChild: !0, children: /* @__PURE__ */ E.jsx(on.div, { "data-panel-overlay": !0, className: "fixed inset-0 z-40 bg-black/35", initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: o ? 0 : 0.16 } }) }),
    /* @__PURE__ */ E.jsx(h5, { ...r, asChild: !0, children: /* @__PURE__ */ E.jsx(
      on.div,
      {
        "data-panel-overlay": !0,
        className: pe("fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-background p-6 text-foreground shadow-lg outline-none", n),
        initial: { opacity: 0, scale: o ? 1 : 0.98 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: o ? 0 : 0.16 },
        children: i
      }
    ) })
  ] });
}
function Dj(n) {
  return /* @__PURE__ */ E.jsx(v5, { asChild: !0, children: /* @__PURE__ */ E.jsx(us, { variant: "outline", ...n }) });
}
function Rj(n) {
  return /* @__PURE__ */ E.jsx(g5, { asChild: !0, children: /* @__PURE__ */ E.jsx(us, { ...n }) });
}
const Mj = Pp(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive: "bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
        outline: "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Oj({
  className: n,
  variant: i = "default",
  asChild: r = !1,
  ...o
}) {
  const u = r ? ZT : "span";
  return /* @__PURE__ */ E.jsx(
    u,
    {
      "data-slot": "badge",
      "data-variant": i,
      className: pe(Mj({ variant: i }), n),
      ...o
    }
  );
}
function _j({ className: n, ...i }) {
  return /* @__PURE__ */ E.jsx(
    "div",
    {
      "data-slot": "card",
      className: pe(
        "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm",
        n
      ),
      ...i
    }
  );
}
function Nj({ className: n, ...i }) {
  return /* @__PURE__ */ E.jsx(
    "div",
    {
      "data-slot": "card-header",
      className: pe(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        n
      ),
      ...i
    }
  );
}
function zj({ className: n, ...i }) {
  return /* @__PURE__ */ E.jsx(
    "div",
    {
      "data-slot": "card-title",
      className: pe("leading-none font-semibold", n),
      ...i
    }
  );
}
function jj({ className: n, ...i }) {
  return /* @__PURE__ */ E.jsx(
    "div",
    {
      "data-slot": "card-content",
      className: pe("px-6", n),
      ...i
    }
  );
}
function Vj({
  className: n,
  ...i
}) {
  return /* @__PURE__ */ E.jsx(
    B5,
    {
      "data-slot": "label",
      className: pe(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        n
      ),
      ...i
    }
  );
}
function Cm({
  className: n,
  size: i = "default",
  ...r
}) {
  return /* @__PURE__ */ E.jsxs(
    "div",
    {
      className: "group/native-select relative w-fit has-[select:disabled]:opacity-50",
      "data-slot": "native-select-wrapper",
      children: [
        /* @__PURE__ */ E.jsx(
          "select",
          {
            "data-slot": "native-select",
            "data-size": i,
            className: pe(
              "h-9 w-full min-w-0 appearance-none rounded-md border border-input bg-transparent px-3 py-2 pr-9 text-sm shadow-xs outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed data-[size=sm]:h-8 data-[size=sm]:py-1 dark:bg-input/30 dark:hover:bg-input/50",
              "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
              "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
              n
            ),
            ...r
          }
        ),
        /* @__PURE__ */ E.jsx(
          oN,
          {
            className: "pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground opacity-50 select-none",
            "aria-hidden": "true",
            "data-slot": "native-select-icon"
          }
        )
      ]
    }
  );
}
function wm({
  className: n,
  ...i
}) {
  return /* @__PURE__ */ E.jsx(
    "option",
    {
      "data-slot": "native-select-option",
      className: pe("bg-[Canvas] text-[CanvasText]", n),
      ...i
    }
  );
}
function Lj({
  className: n,
  orientation: i = "horizontal",
  decorative: r = !0,
  ...o
}) {
  return /* @__PURE__ */ E.jsx(
    G5,
    {
      "data-slot": "separator",
      decorative: r,
      orientation: i,
      className: pe(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        n
      ),
      ...o
    }
  );
}
function Bj({
  className: n,
  defaultValue: i,
  value: r,
  min: o = 0,
  max: u = 100,
  ...f
}) {
  const d = x.useMemo(
    () => Array.isArray(r) ? r : Array.isArray(i) ? i : [o, u],
    [r, i, o, u]
  );
  return /* @__PURE__ */ E.jsxs(
    F5,
    {
      "data-slot": "slider",
      defaultValue: i,
      value: r,
      min: o,
      max: u,
      className: pe(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        n
      ),
      ...f,
      children: [
        /* @__PURE__ */ E.jsx(
          $5,
          {
            "data-slot": "slider-track",
            className: pe(
              "relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
            ),
            children: /* @__PURE__ */ E.jsx(
              W5,
              {
                "data-slot": "slider-range",
                className: pe(
                  "absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
                )
              }
            )
          }
        ),
        Array.from({ length: d.length }, (h, y) => /* @__PURE__ */ E.jsx(
          az,
          {
            "data-slot": "slider-thumb",
            "aria-label": f["aria-label"],
            className: "block size-4 shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
          },
          y
        ))
      ]
    }
  );
}
function Uj({
  className: n,
  size: i = "default",
  checked: r,
  defaultChecked: o,
  onCheckedChange: u,
  ...f
}) {
  const [d, h] = x.useState(o ?? !1), y = r ?? d, g = gc();
  return /* @__PURE__ */ E.jsx(
    fz,
    {
      "data-slot": "switch",
      "data-size": i,
      className: pe(
        "peer group/switch inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-[1.15rem] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
        n
      ),
      ...f,
      checked: y,
      onCheckedChange: (v) => {
        h(v), u?.(v);
      },
      children: /* @__PURE__ */ E.jsx(hz, { asChild: !0, children: /* @__PURE__ */ E.jsx(
        on.span,
        {
          initial: !1,
          animate: { x: y ? i === "sm" ? 10 : 14 : 0 },
          transition: { duration: g ? 0 : 0.14 },
          "data-slot": "switch-thumb",
          className: pe(
            "pointer-events-none block rounded-full bg-background ring-0 group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground"
          )
        }
      ) })
    }
  );
}
function kj({
  className: n,
  orientation: i = "horizontal",
  ...r
}) {
  return /* @__PURE__ */ E.jsx(
    bz,
    {
      "data-slot": "tabs",
      "data-orientation": i,
      orientation: i,
      className: pe(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        n
      ),
      ...r
    }
  );
}
const Hj = Pp(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Pj({
  className: n,
  variant: i = "default",
  ...r
}) {
  return /* @__PURE__ */ E.jsx(
    xz,
    {
      "data-slot": "tabs-list",
      "data-variant": i,
      className: pe(Hj({ variant: i }), n),
      ...r
    }
  );
}
function qS({
  className: n,
  ...i
}) {
  return /* @__PURE__ */ E.jsx(
    Ez,
    {
      "data-slot": "tabs-trigger",
      className: pe(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "data-[state=active]:bg-background data-[state=active]:text-foreground dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        n
      ),
      ...i
    }
  );
}
function YS({
  className: n,
  ...i
}) {
  return /* @__PURE__ */ E.jsx(
    Cz,
    {
      "data-slot": "tabs-content",
      className: pe("flex-1 outline-none", n),
      ...i
    }
  );
}
const Gj = on.create(us);
function se({ children: n, ...i }) {
  const r = gc();
  return /* @__PURE__ */ E.jsx(Gj, { type: "button", whileTap: r ? void 0 : { scale: 0.98 }, transition: { duration: 0.12 }, ...i, children: n });
}
function qj() {
  const [n, i] = x.useState(() => document.documentElement.classList.contains("dark")), r = () => {
    const o = !n;
    document.documentElement.classList.toggle("dark", o);
    try {
      localStorage.setItem("embodiedar-theme", o ? "dark" : "light");
    } catch {
    }
    i(o), window.dispatchEvent(new CustomEvent("embodiedar:theme", { detail: o ? "dark" : "light" }));
  };
  return /* @__PURE__ */ E.jsx(se, { id: "theme-toggle", variant: "ghost", size: "icon-sm", onClick: r, "aria-label": n ? "切换浅色主题" : "切换深色主题", title: n ? "切换浅色主题" : "切换深色主题", children: n ? /* @__PURE__ */ E.jsx(mN, { "aria-hidden": "true" }) : /* @__PURE__ */ E.jsx(dN, { "aria-hidden": "true" }) });
}
function rs({ icon: n, title: i, children: r }) {
  return /* @__PURE__ */ E.jsxs(_j, { className: "control-card", children: [
    /* @__PURE__ */ E.jsx(Nj, { children: /* @__PURE__ */ E.jsxs(zj, { children: [
      /* @__PURE__ */ E.jsx(n, { "aria-hidden": "true" }),
      i
    ] }) }),
    /* @__PURE__ */ E.jsx(jj, { children: r })
  ] });
}
function Yj({ id: n, children: i }) {
  const [r, o] = x.useState(!0), u = x.useRef(null);
  return /* @__PURE__ */ E.jsxs("div", { className: "switch-row", children: [
    /* @__PURE__ */ E.jsx(Vj, { htmlFor: `${n}-switch`, children: i }),
    /* @__PURE__ */ E.jsx("input", { ref: u, id: n, type: "checkbox", defaultChecked: !0, hidden: !0 }),
    /* @__PURE__ */ E.jsx(Uj, { id: `${n}-switch`, checked: r, onCheckedChange: (f) => {
      o(f), u.current && (u.current.checked = f, u.current.dispatchEvent(new Event("change", { bubbles: !0 })));
    } })
  ] });
}
function F2({ id: n = "playback-progress", label: i = "回放位置" }) {
  const r = x.useRef(null), o = x.useRef(null), [u, f] = x.useState({ value: 0, max: 0, disabled: !0 });
  x.useEffect(() => {
    const h = () => {
      const y = r.current, g = { value: Number(y.value), max: Number(y.max), disabled: y.disabled };
      f((v) => v.value === g.value && v.max === g.max && v.disabled === g.disabled ? v : g);
    };
    return window.addEventListener("embodiedar:controls", h), h(), () => window.removeEventListener("embodiedar:controls", h);
  }, []);
  const d = (h, y) => {
    if (r.current) {
      if (r.current.value = String(h[0]), f((g) => ({ ...g, value: h[0] })), y)
        o.current = h[0], r.current.dispatchEvent(new Event("input", { bubbles: !0 }));
      else if (o.current === h[0]) {
        o.current = null;
        return;
      } else
        o.current = null;
      r.current.dispatchEvent(new Event(y ? "change" : "input", { bubbles: !0 }));
    }
  };
  return /* @__PURE__ */ E.jsxs(E.Fragment, { children: [
    /* @__PURE__ */ E.jsx("input", { id: n, ref: r, type: "range", min: "0", max: "0", step: "0.01", defaultValue: "0", disabled: !0, hidden: !0 }),
    /* @__PURE__ */ E.jsx(
      Bj,
      {
        "aria-label": i,
        value: [Math.min(u.value, u.max)],
        min: 0,
        max: u.max || 1,
        step: 0.01,
        disabled: u.disabled || !u.max,
        onPointerDownCapture: () => {
          u.disabled || r.current?.dispatchEvent(new Event("embodiedar:seek-start"));
        },
        onValueChange: (h) => d(h, !1),
        onValueCommit: (h) => d(h, !0)
      }
    )
  ] });
}
function Ij() {
  return /* @__PURE__ */ E.jsxs(E.Fragment, { children: [
    /* @__PURE__ */ E.jsxs(rs, { icon: mS, title: "设备连接", children: [
      /* @__PURE__ */ E.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ E.jsxs(se, { id: "connect-devices", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(mS, {}),
          "连接设备"
        ] }),
        /* @__PURE__ */ E.jsxs(se, { id: "stop", variant: "outline", className: "text-destructive", disabled: !0, children: [
          /* @__PURE__ */ E.jsx($u, {}),
          "停止"
        ] })
      ] }),
      /* @__PURE__ */ E.jsxs("details", { className: "device-details", children: [
        /* @__PURE__ */ E.jsxs("summary", { children: [
          /* @__PURE__ */ E.jsx(aN, { "aria-hidden": "true" }),
          "设备运行详情",
          /* @__PURE__ */ E.jsx(PT, { "aria-hidden": "true" })
        ] }),
        /* @__PURE__ */ E.jsx("pre", { id: "device-status", className: "compact-status", children: "等待设备连接" })
      ] })
    ] }),
    /* @__PURE__ */ E.jsxs(rs, { icon: HT, title: "机器人动作", children: [
      /* @__PURE__ */ E.jsx(Cm, { id: "s53-motion-select", "aria-label": "选择 S53 JSON 动作文件", disabled: !0, children: /* @__PURE__ */ E.jsx(wm, { value: "", children: "正在读取动作列表…" }) }),
      /* @__PURE__ */ E.jsxs(se, { id: "s53-motion-load", variant: "secondary", className: "w-full motion-load", disabled: !0, children: [
        /* @__PURE__ */ E.jsx(GT, {}),
        /* @__PURE__ */ E.jsx("span", { id: "s53-motion-load-label", children: "加载" })
      ] }),
      /* @__PURE__ */ E.jsxs("div", { className: "playback-buttons motion-buttons", children: [
        /* @__PURE__ */ E.jsx(se, { id: "s53-motion-rewind", variant: "ghost", size: "icon", className: "motion-side-control", "aria-label": "回到动作开头", title: "回到动作开头", disabled: !0, children: /* @__PURE__ */ E.jsx(IT, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ E.jsxs(se, { id: "s53-motion-toggle", size: "icon", className: "motion-toggle", "aria-label": "播放动作", title: "播放动作", disabled: !0, children: [
          /* @__PURE__ */ E.jsx("span", { "data-motion-icon": "play", children: /* @__PURE__ */ E.jsx(fm, { "aria-hidden": "true" }) }),
          /* @__PURE__ */ E.jsx("span", { "data-motion-icon": "pause", hidden: !0, children: /* @__PURE__ */ E.jsx(qT, { "aria-hidden": "true" }) })
        ] }),
        /* @__PURE__ */ E.jsx(se, { id: "s53-motion-stop", variant: "ghost", size: "icon", className: "motion-side-control", "aria-label": "停止动作", title: "停止动作", disabled: !0, children: /* @__PURE__ */ E.jsx($u, { "aria-hidden": "true" }) })
      ] }),
      /* @__PURE__ */ E.jsxs("div", { className: "playback-timeline", children: [
        /* @__PURE__ */ E.jsx(F2, { id: "s53-motion-progress", label: "动作位置" }),
        /* @__PURE__ */ E.jsx("div", { id: "s53-motion-time", className: "playback-time", children: "0:00.0 / 0:00.0" })
      ] }),
      /* @__PURE__ */ E.jsx("div", { className: "speed-controls motion-speed-controls", children: /* @__PURE__ */ E.jsx("div", { className: "speed-options", role: "group", "aria-label": "动作倍速", children: [0.5, 1, 2].map((n) => /* @__PURE__ */ E.jsxs(se, { "data-motion-speed": n, variant: "ghost", size: "sm", disabled: !0, children: [
        n,
        "×"
      ] }, n)) }) }),
      /* @__PURE__ */ E.jsx("pre", { id: "s53-motion-status", className: "compact-status", children: "尚未加载机器人动作" }),
      /* @__PURE__ */ E.jsx("div", { id: "s53-motion-message", className: "control-message", role: "status", "aria-live": "polite" })
    ] }),
    /* @__PURE__ */ E.jsxs(rs, { icon: cN, title: "场景与显示", children: [
      /* @__PURE__ */ E.jsxs("div", { className: "recording-file-row", children: [
        /* @__PURE__ */ E.jsx(Cm, { id: "scene-select", "aria-label": "选择场景文件", disabled: !0, children: /* @__PURE__ */ E.jsx(wm, { value: "", children: "正在读取场景列表…" }) }),
        /* @__PURE__ */ E.jsx(se, { id: "scenes-refresh", variant: "outline", size: "icon", "aria-label": "刷新场景列表", title: "刷新场景列表", children: /* @__PURE__ */ E.jsx(YT, {}) })
      ] }),
      /* @__PURE__ */ E.jsx("div", { id: "scene-message", className: "control-message", role: "status", "aria-live": "polite" }),
      /* @__PURE__ */ E.jsx(Lj, { className: "my-3" }),
      /* @__PURE__ */ E.jsx(Yj, { id: "show-registered-scene", children: "显示三维场景" })
    ] })
  ] });
}
function Xj() {
  return /* @__PURE__ */ E.jsxs(E.Fragment, { children: [
    /* @__PURE__ */ E.jsxs(rs, { icon: KT, title: "动作录制", children: [
      /* @__PURE__ */ E.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ E.jsxs(se, { id: "recording-start", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(lN, {}),
          "开始录制"
        ] }),
        /* @__PURE__ */ E.jsxs(se, { id: "recording-stop", variant: "outline", disabled: !0, children: [
          /* @__PURE__ */ E.jsx($u, {}),
          "结束录制"
        ] })
      ] }),
      /* @__PURE__ */ E.jsx("pre", { id: "recording-status", className: "compact-status", role: "status", children: "正在检查录制状态…" })
    ] }),
    /* @__PURE__ */ E.jsxs(rs, { icon: uN, title: "录制文件", children: [
      /* @__PURE__ */ E.jsxs("div", { className: "recording-file-row", children: [
        /* @__PURE__ */ E.jsx(Cm, { id: "recording-select", "aria-label": "录制文件", disabled: !0, children: /* @__PURE__ */ E.jsx(wm, { value: "", children: "正在读取文件…" }) }),
        /* @__PURE__ */ E.jsx(se, { id: "recordings-refresh", variant: "outline", size: "icon", "aria-label": "刷新录制列表", title: "刷新录制列表", disabled: !0, children: /* @__PURE__ */ E.jsx(YT, {}) })
      ] }),
      /* @__PURE__ */ E.jsxs("div", { className: "button-grid", children: [
        /* @__PURE__ */ E.jsxs(se, { id: "playback-load", variant: "secondary", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(GT, {}),
          "打开回放"
        ] }),
        /* @__PURE__ */ E.jsxs(se, { id: "recording-delete", variant: "ghost", className: "text-destructive", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(XT, {}),
          "删除记录"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ E.jsxs(rs, { icon: fm, title: "回放控制", children: [
      /* @__PURE__ */ E.jsxs("div", { className: "playback-buttons motion-buttons", children: [
        /* @__PURE__ */ E.jsx(se, { id: "playback-rewind", variant: "ghost", size: "icon", className: "motion-side-control", "aria-label": "回到回放开头", title: "回到回放开头", disabled: !0, children: /* @__PURE__ */ E.jsx(IT, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ E.jsxs(se, { id: "playback-toggle", size: "icon", className: "motion-toggle", "aria-label": "播放回放", title: "播放回放", disabled: !0, children: [
          /* @__PURE__ */ E.jsx("span", { "data-playback-icon": "play", children: /* @__PURE__ */ E.jsx(fm, { "aria-hidden": "true" }) }),
          /* @__PURE__ */ E.jsx("span", { "data-playback-icon": "pause", hidden: !0, children: /* @__PURE__ */ E.jsx(qT, { "aria-hidden": "true" }) })
        ] }),
        /* @__PURE__ */ E.jsx(se, { id: "playback-stop", variant: "ghost", size: "icon", className: "motion-side-control", "aria-label": "停止回放", title: "停止回放", disabled: !0, children: /* @__PURE__ */ E.jsx($u, { "aria-hidden": "true" }) })
      ] }),
      /* @__PURE__ */ E.jsxs("div", { className: "playback-timeline", children: [
        /* @__PURE__ */ E.jsx(F2, {}),
        /* @__PURE__ */ E.jsx("div", { id: "playback-time", className: "playback-time", children: "0:00.0 / 0:00.0" })
      ] }),
      /* @__PURE__ */ E.jsxs("div", { className: "speed-controls", children: [
        /* @__PURE__ */ E.jsx("span", { children: "播放速度" }),
        /* @__PURE__ */ E.jsx("div", { className: "speed-options", children: [0.5, 1, 2].map((n) => /* @__PURE__ */ E.jsxs(se, { "data-playback-speed": n, variant: "ghost", size: "sm", disabled: !0, children: [
          n,
          "×"
        ] }, n)) })
      ] }),
      /* @__PURE__ */ E.jsx("pre", { id: "playback-status", className: "compact-status", children: "正在检查回放状态…" }),
      /* @__PURE__ */ E.jsxs(se, { id: "playback-exit", variant: "outline", className: "w-full", disabled: !0, children: [
        /* @__PURE__ */ E.jsx(fN, {}),
        "退出回放"
      ] })
    ] }),
    /* @__PURE__ */ E.jsx("div", { id: "recording-playback-message", className: "control-message", role: "status" })
  ] });
}
function Kj() {
  const n = gc();
  return /* @__PURE__ */ E.jsxs(kj, { defaultValue: "controls", className: "workspace-tabs", onValueChange: (i) => {
    const r = document.querySelector(".tab-content");
    r && (r.scrollTop = 0);
    const o = document.getElementById(`tab-${i}`);
    o && !n && Lu(o, { opacity: [0.6, 1], y: [4, 0] }, { duration: 0.16 });
  }, children: [
    /* @__PURE__ */ E.jsxs(Pj, { className: "workspace-tab-list", "aria-label": "控制面板页签", children: [
      /* @__PURE__ */ E.jsxs(qS, { id: "controls-tab", "aria-controls": "tab-controls", value: "controls", children: [
        /* @__PURE__ */ E.jsx(hN, {}),
        "控制"
      ] }),
      /* @__PURE__ */ E.jsxs(qS, { id: "recording-tab", "aria-controls": "tab-recording", value: "recording", children: [
        /* @__PURE__ */ E.jsx(KT, {}),
        "录制与回放"
      ] })
    ] }),
    /* @__PURE__ */ E.jsxs("div", { className: "tab-content", children: [
      /* @__PURE__ */ E.jsx(YS, { id: "tab-controls", "aria-labelledby": "controls-tab", value: "controls", forceMount: !0, children: /* @__PURE__ */ E.jsx(Ij, {}) }),
      /* @__PURE__ */ E.jsx(YS, { id: "tab-recording", "aria-labelledby": "recording-tab", value: "recording", forceMount: !0, children: /* @__PURE__ */ E.jsx(Xj, {}) })
    ] })
  ] });
}
function Fj() {
  const [n, i] = x.useState(null), r = x.useRef(null), o = (u) => {
    r.current?.(u), r.current = null, i(null), requestAnimationFrame(() => window.dispatchEvent(new Event("embodiedar:dialog-close")));
  };
  return x.useEffect(() => {
    const u = (f) => {
      const d = f.detail;
      r.current?.(!1), r.current = d.resolve, i(d.filename);
    };
    return window.addEventListener("embodiedar:confirm-delete", u), () => {
      window.removeEventListener("embodiedar:confirm-delete", u), r.current?.(!1);
    };
  }, []), /* @__PURE__ */ E.jsx(Ej, { open: n !== null, onOpenChange: (u) => {
    u || o(!1);
  }, children: /* @__PURE__ */ E.jsxs(wj, { children: [
    /* @__PURE__ */ E.jsx(Aj, { className: "text-base font-semibold", children: "删除这条录制？" }),
    /* @__PURE__ */ E.jsxs(Cj, { className: "text-sm leading-relaxed text-muted-foreground break-all", children: [
      n,
      " 将被永久删除，此操作无法撤销。"
    ] }),
    /* @__PURE__ */ E.jsxs("div", { className: "flex justify-end gap-2", children: [
      /* @__PURE__ */ E.jsx(Dj, { onClick: () => o(!1), children: "取消" }),
      /* @__PURE__ */ E.jsxs(Rj, { variant: "destructive", onClick: () => o(!0), children: [
        /* @__PURE__ */ E.jsx(XT, {}),
        "确认删除"
      ] })
    ] })
  ] }) });
}
function Zj() {
  return /* @__PURE__ */ E.jsxs(kO, { reducedMotion: "user", transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] }, children: [
    /* @__PURE__ */ E.jsx(xj, {}),
    /* @__PURE__ */ E.jsx(Fj, {}),
    /* @__PURE__ */ E.jsx(us, { id: "sidebar-toggle", variant: "ghost", className: "sidebar-toggle is-collapsed", "aria-label": "展开EmbodiedAR控制面板", "aria-controls": "hud", "aria-expanded": "false", title: "移至左侧边缘展开控制面板", children: /* @__PURE__ */ E.jsx(PT, { "aria-hidden": "true" }) }),
    /* @__PURE__ */ E.jsxs("aside", { id: "hud", className: "sidebar is-collapsed", "aria-label": "EmbodiedAR控制面板", "aria-hidden": "true", inert: !0, children: [
      /* @__PURE__ */ E.jsxs("header", { className: "sidebar-header", children: [
        /* @__PURE__ */ E.jsxs("div", { className: "brand-row", children: [
          /* @__PURE__ */ E.jsx("div", { className: "brand", children: /* @__PURE__ */ E.jsxs("div", { children: [
            /* @__PURE__ */ E.jsx("h1", { children: "EmbodiedAR" }),
            /* @__PURE__ */ E.jsx("p", { children: "人机交互可视化系统" })
          ] }) }),
          /* @__PURE__ */ E.jsx(qj, {})
        ] }),
        /* @__PURE__ */ E.jsxs("div", { className: "system-summary", children: [
          /* @__PURE__ */ E.jsxs(Oj, { variant: "secondary", className: "system-badge", children: [
            /* @__PURE__ */ E.jsx("span", { id: "system-status-dot", className: "status-dot status-idle" }),
            /* @__PURE__ */ E.jsx("span", { id: "system-status", children: "等待连接设备" })
          ] }),
          /* @__PURE__ */ E.jsx("div", { id: "status", className: "last-update", role: "status" })
        ] }),
        /* @__PURE__ */ E.jsxs("div", { id: "error-row", className: "error-row", hidden: !0, children: [
          /* @__PURE__ */ E.jsx("span", { className: "error-label", children: "运行提示" }),
          /* @__PURE__ */ E.jsx("span", { id: "error-message", children: "-" })
        ] }),
        /* @__PURE__ */ E.jsx("div", { id: "renderer-error", className: "error-row", role: "alert", hidden: !0, children: "三维组件加载失败。请检查网络后刷新；仍可切换面板和主题。" })
      ] }),
      /* @__PURE__ */ E.jsx("section", { className: "view-controls", children: /* @__PURE__ */ E.jsxs("nav", { className: "camera-controls", "aria-label": "相机视角", children: [
        /* @__PURE__ */ E.jsxs(se, { id: "free-view", variant: "outline", "aria-pressed": "true", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(sN, {}),
          "自由"
        ] }),
        /* @__PURE__ */ E.jsxs(se, { id: "robot-view", variant: "outline", "aria-pressed": "false", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(HT, {}),
          "机器人"
        ] }),
        /* @__PURE__ */ E.jsxs(se, { id: "smpl-view", variant: "outline", "aria-pressed": "false", disabled: !0, children: [
          /* @__PURE__ */ E.jsx(pN, {}),
          "真人"
        ] })
      ] }) }),
      /* @__PURE__ */ E.jsx(Kj, {})
    ] })
  ] });
}
function Qj() {
  const n = document.getElementById("hud"), i = document.getElementById("sidebar-toggle"), r = 280;
  let o, u, f = !1, d = !1, h = !1, y = !1, g = !1;
  const v = /* @__PURE__ */ new Set();
  function m() {
    clearTimeout(o);
  }
  function b(A) {
    if (m(), f === A) return;
    f = A, !A && n.contains(document.activeElement) && i.focus({ preventScroll: !0 }), u?.stop();
    const C = n.getBoundingClientRect().width + parseFloat(getComputedStyle(n).left), O = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    u = tN(n, { transform: `translateX(${A ? 0 : -C}px)` }, {
      duration: O ? 0 : 0.18,
      ease: [0.22, 1, 0.36, 1]
    }), n.inert = !A, n.classList.toggle("is-collapsed", !A), n.setAttribute("aria-hidden", String(!A)), i.classList.toggle("is-collapsed", !A), i.setAttribute("aria-expanded", String(A)), i.setAttribute("aria-label", `${A ? "收起" : "展开"}EmbodiedAR控制面板`);
  }
  function T() {
    m(), f && (o = setTimeout(() => {
      if (document.querySelector("[data-panel-overlay]")) return;
      const A = h && n.contains(document.activeElement);
      !d && !A && !y && !g && !v.size && b(!1);
    }, r));
  }
  for (const A of [n, i])
    A.addEventListener("pointerenter", (C) => {
      C.pointerType === "mouse" && (d = !0, m(), C.buttons || b(!0));
    }), A.addEventListener("pointerleave", (C) => {
      C.pointerType === "mouse" && (d = !1, T());
    });
  i.addEventListener("click", (A) => {
    A.pointerType === "mouse" ? b(!0) : b(!f);
  }), document.addEventListener("pointerdown", (A) => {
    document.querySelector("[data-panel-overlay]") || (h = !1, n.contains(A.target) ? (y = A.target.tagName === "SELECT", y || v.add(A.pointerId), m()) : i.contains(A.target) || (y = !1, d = !1, b(!1)));
  }, !0), document.addEventListener("pointermove", (A) => {
    !y || A.pointerType !== "mouse" || A.buttons || A.target.tagName !== "SELECT" && (y = !1, d = n.contains(A.target) || i.contains(A.target), T());
  });
  function w(A) {
    if (!v.delete(A.pointerId)) return;
    const C = document.elementFromPoint(A.clientX, A.clientY);
    d = n.contains(C) || i.contains(C), A.pointerType === "mouse" && T();
  }
  window.addEventListener("pointerup", w), window.addEventListener("pointercancel", w), document.addEventListener("keydown", (A) => {
    A.key === "Tab" && (h = !0), A.key === "Escape" && f && !g && !document.querySelector("[data-panel-overlay]") && (y ? (y = !1, T()) : b(!1));
  }), n.addEventListener("focusin", () => b(!0)), n.addEventListener("focusout", () => {
    y = !1, T();
  }), n.addEventListener("change", (A) => {
    A.target.tagName === "SELECT" && (y = !1, T());
  });
  for (const A of n.querySelectorAll('input[type="file"]')) {
    A.addEventListener("click", () => {
      g = !0, m();
    });
    for (const C of ["change", "cancel"])
      A.addEventListener(C, () => {
        g = !1, T();
      });
  }
  window.addEventListener("focus", () => {
    g && (g = !1, T());
  }), window.addEventListener("resize", () => {
    if (!f) {
      u?.stop();
      const A = n.getBoundingClientRect().width + parseFloat(getComputedStyle(n).left);
      n.style.transform = `translateX(${-A}px)`;
    }
  }), window.addEventListener("embodiedar:dialog-close", T), b(!1);
}
Rm.flushSync(() => eD.createRoot(document.getElementById("ui-root")).render(/* @__PURE__ */ E.jsx(Zj, {})));
Qj();
const Jj = "/main.js";
import(
  /* @vite-ignore */
  Jj
).catch((n) => {
  console.error("[EmbodiedAR] 三维组件初始化失败", n);
  const i = document.getElementById("renderer-error");
  i && (i.hidden = !1);
});
